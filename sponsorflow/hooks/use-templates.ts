'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useTemplates() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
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

  // Load templates from Supabase
  useEffect(() => {
    if (!organizationId) return;

    const loadTemplates = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('email_templates')
          .select('*')
          .eq('organization_id', organizationId)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const templatesWithDates = (data || []).map((t: any) => ({
          id: t.id,
          organizationId: t.organization_id,
          name: t.name,
          subject: t.subject,
          body: t.body,
          category: t.category,
          isDefault: t.is_default,
          usageCount: t.usage_count || 0,
          metadata: t.metadata || {},
          createdAt: new Date(t.created_at),
          updatedAt: new Date(t.updated_at),
        }));

        setTemplates(templatesWithDates);
      } catch (error) {
        console.error('Error loading templates:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTemplates();

    // Real-time subscription
    const subscription = supabase
      .channel('email_templates_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'email_templates',
          filter: `organization_id=eq.${organizationId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newTemplate = {
              id: payload.new.id,
              organizationId: payload.new.organization_id,
              name: payload.new.name,
              subject: payload.new.subject,
              body: payload.new.body,
              category: payload.new.category,
              isDefault: payload.new.is_default,
              usageCount: payload.new.usage_count || 0,
              metadata: payload.new.metadata || {},
              createdAt: new Date(payload.new.created_at),
              updatedAt: new Date(payload.new.updated_at),
            };
            setTemplates((prev) => [newTemplate, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setTemplates((prev) =>
              prev.map((t) =>
                t.id === payload.new.id
                  ? {
                      ...t,
                      name: payload.new.name,
                      subject: payload.new.subject,
                      body: payload.new.body,
                      category: payload.new.category,
                      usageCount: payload.new.usage_count || 0,
                      metadata: payload.new.metadata || {},
                      updatedAt: new Date(payload.new.updated_at),
                    }
                  : t
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setTemplates((prev) => prev.filter((t) => t.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [organizationId]);

  // Create template
  const createTemplate = useCallback(
    async (templateData: any) => {
      if (!organizationId) throw new Error('No organization found');

      const { data, error } = await supabase
        .from('email_templates')
        .insert({
          organization_id: organizationId,
          name: templateData.name,
          subject: templateData.subject,
          body: templateData.body,
          category: templateData.category,
          is_default: false,
          usage_count: 0,
          metadata: templateData.metadata || {},
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating template:', error);
        throw error;
      }

      return data;
    },
    [organizationId, supabase]
  );

  // Update template
  const updateTemplate = useCallback(
    async (id: string, updates: any) => {
      const { error } = await supabase
        .from('email_templates')
        .update({
          name: updates.name,
          subject: updates.subject,
          body: updates.body,
          category: updates.category,
          metadata: updates.metadata,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating template:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Delete template
  const deleteTemplate = useCallback(
    async (id: string) => {
      const template = templates.find((t) => t.id === id);
      if (template?.isDefault) {
        throw new Error('Cannot delete default templates');
      }

      const { error } = await supabase
        .from('email_templates')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting template:', error);
        throw error;
      }
    },
    [templates, supabase]
  );

  // Duplicate template
  const duplicateTemplate = useCallback(
    async (id: string) => {
      const template = templates.find((t) => t.id === id);
      if (!template) throw new Error('Template not found');

      const { data, error } = await supabase
        .from('email_templates')
        .insert({
          organization_id: organizationId,
          name: `${template.name} (Copy)`,
          subject: template.subject,
          body: template.body,
          category: template.category,
          is_default: false,
          usage_count: 0,
          metadata: template.metadata || {},
        })
        .select()
        .single();

      if (error) {
        console.error('Error duplicating template:', error);
        throw error;
      }

      return data;
    },
    [templates, organizationId, supabase]
  );

  // Increment usage count
  const incrementUsage = useCallback(
    async (id: string) => {
      const template = templates.find((t) => t.id === id);
      if (!template) return;

      const { error } = await supabase
        .from('email_templates')
        .update({
          usage_count: (template.usageCount || 0) + 1,
        })
        .eq('id', id);

      if (error) {
        console.error('Error incrementing usage count:', error);
      }
    },
    [templates, supabase]
  );

  // Get template by ID
  const getTemplate = useCallback(
    (id: string) => {
      return templates.find((t) => t.id === id);
    },
    [templates]
  );

  // Get templates by category
  const getTemplatesByCategory = useCallback(
    (category: string) => {
      return templates.filter((t) => t.category === category);
    },
    [templates]
  );

  // Get default templates
  const getDefaultTemplates = useCallback(() => {
    return templates.filter((t) => t.isDefault);
  }, [templates]);

  // Get custom templates
  const getCustomTemplates = useCallback(() => {
    return templates.filter((t) => !t.isDefault);
  }, [templates]);

  return {
    templates,
    loading,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    duplicateTemplate,
    incrementUsage,
    getTemplate,
    getTemplatesByCategory,
    getDefaultTemplates,
    getCustomTemplates,
  };
}
