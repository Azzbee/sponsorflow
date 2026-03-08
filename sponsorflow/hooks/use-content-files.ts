'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

export type FileCategory = 'document' | 'image' | 'video' | 'presentation' | 'other';

export interface ContentFile {
  id: string;
  organizationId: string;
  userId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storagePath: string;
  publicUrl: string;
  category: FileCategory;
  description: string | null;
  tags: string[];
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  userName?: string;
}

export function useContentFiles() {
  const [files, setFiles] = useState<ContentFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const supabase = createClient();

  // Get user's organization
  useEffect(() => {
    const getOrganization = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: membership } = await supabase
        .from('memberships')
        .select('organization_id')
        .eq('user_id', user.id)
        .single();

      if (membership) {
        setOrganizationId(membership.organization_id);
      }
    };

    getOrganization();
  }, []);

  // Load files
  useEffect(() => {
    if (!organizationId) return;

    const loadFiles = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('content_files')
          .select(`
            *,
            user:users!content_files_user_id_fkey(full_name)
          `)
          .eq('organization_id', organizationId)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const filesWithDates = (data || []).map((f: any) => ({
          id: f.id,
          organizationId: f.organization_id,
          userId: f.user_id,
          fileName: f.file_name,
          fileType: f.file_type,
          fileSize: f.file_size,
          storagePath: f.storage_path,
          publicUrl: f.public_url,
          category: f.category as FileCategory,
          description: f.description,
          tags: f.tags || [],
          metadata: f.metadata || {},
          createdAt: new Date(f.created_at),
          updatedAt: new Date(f.updated_at),
          userName: f.user?.full_name || null,
        }));

        setFiles(filesWithDates);
      } catch (error) {
        console.error('Error loading files:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFiles();

    // Real-time subscription
    const subscription = supabase
      .channel('content_files_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'content_files',
          filter: `organization_id=eq.${organizationId}`,
        },
        () => {
          loadFiles(); // Reload when files change
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [organizationId]);

  // Upload file
  const uploadFile = useCallback(
    async (file: File, category: FileCategory, description?: string, tags?: string[]) => {
      if (!organizationId) throw new Error('No organization found');

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      setUploading(true);
      try {
        // Generate unique file name
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${organizationId}/${category}/${fileName}`;

        // Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from('user-uploads')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('user-uploads')
          .getPublicUrl(filePath);

        // Save file metadata to database
        const { data, error } = await supabase
          .from('content_files')
          .insert({
            organization_id: organizationId,
            user_id: user.id,
            file_name: file.name,
            file_type: file.type,
            file_size: file.size,
            storage_path: filePath,
            public_url: publicUrl,
            category,
            description: description || null,
            tags: tags || [],
          })
          .select()
          .single();

        if (error) throw error;

        return data;
      } catch (error) {
        console.error('Error uploading file:', error);
        throw error;
      } finally {
        setUploading(false);
      }
    },
    [organizationId, supabase]
  );

  // Update file metadata
  const updateFile = useCallback(
    async (id: string, updates: { description?: string; tags?: string[]; category?: FileCategory }) => {
      const { error } = await supabase
        .from('content_files')
        .update({
          description: updates.description,
          tags: updates.tags,
          category: updates.category,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating file:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Delete file
  const deleteFile = useCallback(
    async (id: string) => {
      const file = files.find((f) => f.id === id);
      if (!file) throw new Error('File not found');

      try {
        // Delete from storage
        const { error: storageError } = await supabase.storage
          .from('user-uploads')
          .remove([file.storagePath]);

        if (storageError) throw storageError;

        // Delete from database
        const { error: dbError } = await supabase
          .from('content_files')
          .delete()
          .eq('id', id);

        if (dbError) throw dbError;
      } catch (error) {
        console.error('Error deleting file:', error);
        throw error;
      }
    },
    [files, supabase]
  );

  // Get files by category
  const getFilesByCategory = useCallback(
    (category: FileCategory) => {
      return files.filter((f) => f.category === category);
    },
    [files]
  );

  // Search files
  const searchFiles = useCallback(
    (query: string) => {
      const lowercaseQuery = query.toLowerCase();
      return files.filter(
        (f) =>
          f.fileName.toLowerCase().includes(lowercaseQuery) ||
          f.description?.toLowerCase().includes(lowercaseQuery) ||
          f.tags.some((tag) => tag.toLowerCase().includes(lowercaseQuery))
      );
    },
    [files]
  );

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return {
    files,
    loading,
    uploading,
    uploadFile,
    updateFile,
    deleteFile,
    getFilesByCategory,
    searchFiles,
    formatFileSize,
  };
}
