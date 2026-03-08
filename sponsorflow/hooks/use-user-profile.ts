'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  phone: string | null;
  title: string | null;
  bio: string | null;
  timezone: string | null;
  language: string | null;
  notificationPreferences: {
    email: boolean;
    push: boolean;
    sms: boolean;
    dealUpdates: boolean;
    teamActivity: boolean;
    reminders: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const supabase = createClient();

  // Load user profile
  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        if (data) {
          setProfile({
            id: data.id,
            email: data.email,
            fullName: data.full_name,
            avatarUrl: data.avatar_url,
            phone: data.phone,
            title: data.title,
            bio: data.bio,
            timezone: data.timezone,
            language: data.language,
            notificationPreferences: data.notification_preferences || {
              email: true,
              push: true,
              sms: false,
              dealUpdates: true,
              teamActivity: true,
              reminders: true,
            },
            createdAt: new Date(data.created_at),
            updatedAt: new Date(data.updated_at),
          });
        }
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();

    // Real-time subscription for profile updates
    const { data: { user } } = supabase.auth.getUser().then(({ data }) => data);

    if (user) {
      const subscription = supabase
        .channel('user_profile_changes')
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'users',
            filter: `id=eq.${user.id}`,
          },
          (payload) => {
            const updated = payload.new;
            setProfile({
              id: updated.id,
              email: updated.email,
              fullName: updated.full_name,
              avatarUrl: updated.avatar_url,
              phone: updated.phone,
              title: updated.title,
              bio: updated.bio,
              timezone: updated.timezone,
              language: updated.language,
              notificationPreferences: updated.notification_preferences || {},
              createdAt: new Date(updated.created_at),
              updatedAt: new Date(updated.updated_at),
            });
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  // Update profile
  const updateProfile = useCallback(
    async (updates: Partial<Omit<UserProfile, 'id' | 'email' | 'createdAt' | 'updatedAt'>>) => {
      if (!profile) throw new Error('No profile loaded');

      const { error } = await supabase
        .from('users')
        .update({
          full_name: updates.fullName,
          phone: updates.phone,
          title: updates.title,
          bio: updates.bio,
          timezone: updates.timezone,
          language: updates.language,
          notification_preferences: updates.notificationPreferences,
        })
        .eq('id', profile.id);

      if (error) {
        console.error('Error updating profile:', error);
        throw error;
      }
    },
    [profile, supabase]
  );

  // Upload avatar
  const uploadAvatar = useCallback(
    async (file: File) => {
      if (!profile) throw new Error('No profile loaded');

      setUploading(true);
      try {
        // Generate unique file name
        const fileExt = file.name.split('.').pop();
        const fileName = `${profile.id}-${Date.now()}.${fileExt}`;
        const filePath = `avatars/${fileName}`;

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

        // Update user profile with new avatar URL
        await supabase
          .from('users')
          .update({ avatar_url: publicUrl })
          .eq('id', profile.id);

        // Delete old avatar if exists
        if (profile.avatarUrl && profile.avatarUrl.includes('user-uploads')) {
          const oldPath = profile.avatarUrl.split('/user-uploads/')[1];
          if (oldPath) {
            await supabase.storage
              .from('user-uploads')
              .remove([oldPath]);
          }
        }

        setProfile({ ...profile, avatarUrl: publicUrl });

        return publicUrl;
      } catch (error) {
        console.error('Error uploading avatar:', error);
        throw error;
      } finally {
        setUploading(false);
      }
    },
    [profile, supabase]
  );

  // Remove avatar
  const removeAvatar = useCallback(
    async () => {
      if (!profile) throw new Error('No profile loaded');

      try {
        // Delete from storage if exists
        if (profile.avatarUrl && profile.avatarUrl.includes('user-uploads')) {
          const filePath = profile.avatarUrl.split('/user-uploads/')[1];
          if (filePath) {
            await supabase.storage
              .from('user-uploads')
              .remove([filePath]);
          }
        }

        // Update profile
        await supabase
          .from('users')
          .update({ avatar_url: null })
          .eq('id', profile.id);

        setProfile({ ...profile, avatarUrl: null });
      } catch (error) {
        console.error('Error removing avatar:', error);
        throw error;
      }
    },
    [profile, supabase]
  );

  // Change password
  const changePassword = useCallback(
    async (newPassword: string) => {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        console.error('Error changing password:', error);
        throw error;
      }
    },
    [supabase]
  );

  return {
    profile,
    loading,
    uploading,
    updateProfile,
    uploadAvatar,
    removeAvatar,
    changePassword,
  };
}
