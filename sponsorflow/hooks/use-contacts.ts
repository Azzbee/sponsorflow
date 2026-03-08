'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Contact } from '@/types/company';

export function useContacts(companyId?: string) {
  const [contacts, setContacts] = useState<Contact[]>([]);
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

  // Load contacts from Supabase
  useEffect(() => {
    if (!organizationId) return;

    const loadContacts = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('contacts')
          .select('*')
          .eq('organization_id', organizationId);

        if (companyId) {
          query = query.eq('company_id', companyId);
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;

        const contactsWithDates = (data || []).map((c: any) => ({
          id: c.id,
          companyId: c.company_id,
          firstName: c.first_name,
          lastName: c.last_name,
          email: c.email,
          phone: c.phone,
          title: c.title,
          role: c.role,
          isPrimary: c.is_primary,
          notes: c.notes,
          linkedinUrl: c.linkedin_url,
          twitterHandle: c.twitter_handle,
          createdAt: new Date(c.created_at),
          updatedAt: new Date(c.updated_at),
        }));

        setContacts(contactsWithDates);
      } catch (error) {
        console.error('Error loading contacts:', error);
      } finally {
        setLoading(false);
      }
    };

    loadContacts();

    // Set up real-time subscription
    const channelName = companyId ? `contacts_${companyId}` : 'contacts_all';
    const subscription = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'contacts',
          filter: companyId 
            ? `company_id=eq.${companyId}`
            : `organization_id=eq.${organizationId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newContact = {
              id: payload.new.id,
              companyId: payload.new.company_id,
              firstName: payload.new.first_name,
              lastName: payload.new.last_name,
              email: payload.new.email,
              phone: payload.new.phone,
              title: payload.new.title,
              role: payload.new.role,
              isPrimary: payload.new.is_primary,
              notes: payload.new.notes,
              linkedinUrl: payload.new.linkedin_url,
              twitterHandle: payload.new.twitter_handle,
              createdAt: new Date(payload.new.created_at),
              updatedAt: new Date(payload.new.updated_at),
            };
            setContacts((prev) => [newContact, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setContacts((prev) =>
              prev.map((c) =>
                c.id === payload.new.id
                  ? {
                      ...c,
                      firstName: payload.new.first_name,
                      lastName: payload.new.last_name,
                      email: payload.new.email,
                      phone: payload.new.phone,
                      title: payload.new.title,
                      role: payload.new.role,
                      isPrimary: payload.new.is_primary,
                      notes: payload.new.notes,
                      linkedinUrl: payload.new.linkedin_url,
                      twitterHandle: payload.new.twitter_handle,
                      updatedAt: new Date(payload.new.updated_at),
                    }
                  : c
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setContacts((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [organizationId, companyId]);

  // Create contact
  const createContact = useCallback(
    async (contactData: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>) => {
      if (!organizationId) throw new Error('No organization found');

      const { data, error } = await supabase
        .from('contacts')
        .insert({
          organization_id: organizationId,
          company_id: contactData.companyId,
          first_name: contactData.firstName,
          last_name: contactData.lastName,
          email: contactData.email,
          phone: contactData.phone,
          title: contactData.title,
          role: contactData.role,
          is_primary: contactData.isPrimary || false,
          notes: contactData.notes,
          linkedin_url: contactData.linkedinUrl,
          twitter_handle: contactData.twitterHandle,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating contact:', error);
        throw error;
      }

      return {
        id: data.id,
        companyId: data.company_id,
        firstName: data.first_name,
        lastName: data.last_name,
        email: data.email,
        phone: data.phone,
        title: data.title,
        role: data.role,
        isPrimary: data.is_primary,
        notes: data.notes,
        linkedinUrl: data.linkedin_url,
        twitterHandle: data.twitter_handle,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };
    },
    [organizationId, supabase]
  );

  // Update contact
  const updateContact = useCallback(
    async (id: string, updates: Partial<Contact>) => {
      const { error } = await supabase
        .from('contacts')
        .update({
          first_name: updates.firstName,
          last_name: updates.lastName,
          email: updates.email,
          phone: updates.phone,
          title: updates.title,
          role: updates.role,
          is_primary: updates.isPrimary,
          notes: updates.notes,
          linkedin_url: updates.linkedinUrl,
          twitter_handle: updates.twitterHandle,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating contact:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Delete contact
  const deleteContact = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from('contacts')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting contact:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Get contact by ID
  const getContactById = useCallback(
    (id: string): Contact | undefined => {
      return contacts.find((contact) => contact.id === id);
    },
    [contacts]
  );

  // Get contacts for a company
  const getContactsByCompanyId = useCallback(
    (companyId: string): Contact[] => {
      return contacts.filter((contact) => contact.companyId === companyId);
    },
    [contacts]
  );

  // Get primary contact for a company
  const getPrimaryContact = useCallback(
    (companyId: string): Contact | undefined => {
      return contacts.find(
        (contact) => contact.companyId === companyId && contact.isPrimary
      );
    },
    [contacts]
  );

  // Set primary contact (and unset others for the same company)
  const setPrimaryContact = useCallback(
    async (contactId: string) => {
      const contact = contacts.find((c) => c.id === contactId);
      if (!contact) return;

      // First, unset all primary contacts for this company
      await supabase
        .from('contacts')
        .update({ is_primary: false })
        .eq('company_id', contact.companyId);

      // Then set this one as primary
      await supabase
        .from('contacts')
        .update({ is_primary: true })
        .eq('id', contactId);
    },
    [contacts, supabase]
  );

  const filteredContacts = companyId
    ? contacts.filter((c) => c.companyId === companyId)
    : contacts;

  return {
    contacts: filteredContacts,
    allContacts: contacts,
    loading,
    createContact,
    updateContact,
    deleteContact,
    getContactById,
    getContactsByCompanyId,
    getPrimaryContact,
    setPrimaryContact,
  };
}
