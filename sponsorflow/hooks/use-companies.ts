'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Company, CompanyFilters, CompanyWithContacts } from '@/types/company';

export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<CompanyFilters>({});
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

  // Load companies from Supabase
  useEffect(() => {
    if (!organizationId) return;

    const loadCompanies = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('companies')
          .select('*')
          .eq('organization_id', organizationId)
          .order('updated_at', { ascending: false });

        if (error) throw error;

        // Convert database format to app format
        const companiesWithDates = (data || []).map((c: any) => ({
          id: c.id,
          name: c.name,
          website: c.website,
          industry: c.industry,
          size: c.size,
          location: c.location,
          description: c.description,
          notes: c.notes,
          status: c.status,
          tier: c.tier,
          assignedTo: c.assigned_to,
          lastContactAt: c.last_contact_at ? new Date(c.last_contact_at) : undefined,
          lastContactBy: c.last_contact_by,
          createdAt: new Date(c.created_at),
          updatedAt: new Date(c.updated_at),
        }));

        setCompanies(companiesWithDates);
      } catch (error) {
        console.error('Error loading companies:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCompanies();

    // Set up real-time subscription
    const subscription = supabase
      .channel('companies_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'companies',
          filter: `organization_id=eq.${organizationId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newCompany = {
              id: payload.new.id,
              name: payload.new.name,
              website: payload.new.website,
              industry: payload.new.industry,
              size: payload.new.size,
              location: payload.new.location,
              description: payload.new.description,
              notes: payload.new.notes,
              status: payload.new.status,
              tier: payload.new.tier,
              assignedTo: payload.new.assigned_to,
              lastContactAt: payload.new.last_contact_at ? new Date(payload.new.last_contact_at) : undefined,
              lastContactBy: payload.new.last_contact_by,
              createdAt: new Date(payload.new.created_at),
              updatedAt: new Date(payload.new.updated_at),
            };
            setCompanies((prev) => [newCompany, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setCompanies((prev) =>
              prev.map((c) =>
                c.id === payload.new.id
                  ? {
                      ...c,
                      name: payload.new.name,
                      website: payload.new.website,
                      industry: payload.new.industry,
                      size: payload.new.size,
                      location: payload.new.location,
                      description: payload.new.description,
                      notes: payload.new.notes,
                      status: payload.new.status,
                      tier: payload.new.tier,
                      assignedTo: payload.new.assigned_to,
                      lastContactAt: payload.new.last_contact_at ? new Date(payload.new.last_contact_at) : undefined,
                      lastContactBy: payload.new.last_contact_by,
                      updatedAt: new Date(payload.new.updated_at),
                    }
                  : c
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setCompanies((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [organizationId]);

  // Create company
  const createCompany = useCallback(
    async (companyData: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) => {
      if (!organizationId) throw new Error('No organization found');

      const { data, error } = await supabase
        .from('companies')
        .insert({
          organization_id: organizationId,
          name: companyData.name,
          website: companyData.website,
          industry: companyData.industry,
          size: companyData.size,
          location: companyData.location,
          description: companyData.description,
          notes: companyData.notes,
          status: companyData.status,
          tier: companyData.tier,
          assigned_to: companyData.assignedTo,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating company:', error);
        throw error;
      }

      return {
        id: data.id,
        name: data.name,
        website: data.website,
        industry: data.industry,
        size: data.size,
        location: data.location,
        description: data.description,
        notes: data.notes,
        status: data.status,
        tier: data.tier,
        assignedTo: data.assigned_to,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };
    },
    [organizationId, supabase]
  );

  // Update company
  const updateCompany = useCallback(
    async (id: string, updates: Partial<Company>) => {
      const { error } = await supabase
        .from('companies')
        .update({
          name: updates.name,
          website: updates.website,
          industry: updates.industry,
          size: updates.size,
          location: updates.location,
          description: updates.description,
          notes: updates.notes,
          status: updates.status,
          tier: updates.tier,
          assigned_to: updates.assignedTo,
        })
        .eq('id', id);

      if (error) {
        console.error('Error updating company:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Delete company
  const deleteCompany = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from('companies')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting company:', error);
        throw error;
      }
    },
    [supabase]
  );

  // Get company by ID
  const getCompanyById = useCallback(
    (id: string): Company | undefined => {
      return companies.find((company) => company.id === id);
    },
    [companies]
  );

  // Get company with contacts
  const getCompanyWithContacts = useCallback(
    async (id: string): Promise<CompanyWithContacts | undefined> => {
      const company = companies.find((c) => c.id === id);
      if (!company) return undefined;

      const { data: contacts, error } = await supabase
        .from('contacts')
        .select('*')
        .eq('company_id', id);

      if (error) {
        console.error('Error fetching contacts:', error);
        return { ...company, contacts: [] };
      }

      const contactsWithDates = (contacts || []).map((c: any) => ({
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

      return {
        ...company,
        contacts: contactsWithDates,
      };
    },
    [companies, supabase]
  );

  // Filter companies
  const filteredCompanies = useCallback(() => {
    let result = [...companies];

    // Search filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      result = result.filter(
        (company) =>
          company.name.toLowerCase().includes(query) ||
          company.industry?.toLowerCase().includes(query) ||
          company.location?.toLowerCase().includes(query)
      );
    }

    // Industry filter
    if (filters.industry) {
      result = result.filter((company) => company.industry === filters.industry);
    }

    // Size filter
    if (filters.size) {
      result = result.filter((company) => company.size === filters.size);
    }

    // Sort
    const sortBy = filters.sortBy || 'updatedAt';
    const sortOrder = filters.sortOrder || 'desc';

    result.sort((a, b) => {
      let aVal: any = a[sortBy];
      let bVal: any = b[sortBy];

      // Handle dates
      if (aVal instanceof Date && bVal instanceof Date) {
        aVal = aVal.getTime();
        bVal = bVal.getTime();
      }

      // Handle strings
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    return result;
  }, [companies, filters]);

  // Get unique industries
  const getIndustries = useCallback(() => {
    const industries = companies
      .map((c) => c.industry)
      .filter((i): i is string => !!i);
    return Array.from(new Set(industries)).sort();
  }, [companies]);

  return {
    companies: filteredCompanies(),
    allCompanies: companies,
    loading,
    filters,
    setFilters,
    createCompany,
    updateCompany,
    deleteCompany,
    getCompanyById,
    getCompanyWithContacts,
    getIndustries,
  };
}
