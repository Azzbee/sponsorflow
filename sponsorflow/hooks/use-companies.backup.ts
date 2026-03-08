'use client';

import { useState, useEffect, useCallback } from 'react';
import { Company, CompanyFilters, CompanyWithContacts } from '@/types/company';
import { sampleCompanies, sampleContacts } from '@/lib/sample-companies';
import { generateId } from '@/lib/utils';

export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<CompanyFilters>({});

  // Load initial data
  useEffect(() => {
    const loadCompanies = async () => {
      setLoading(true);
      try {
        // In a real app, this would be an API call
        // For now, load from local storage or use sample data
        const storedCompanies = localStorage.getItem('sponsorflow_companies');
        if (storedCompanies) {
          const parsed = JSON.parse(storedCompanies);
          // Convert date strings back to Date objects
          const companiesWithDates = parsed.map((c: any) => ({
            ...c,
            createdAt: new Date(c.createdAt),
            updatedAt: new Date(c.updatedAt),
          }));
          setCompanies(companiesWithDates);
        } else {
          setCompanies(sampleCompanies);
          localStorage.setItem('sponsorflow_companies', JSON.stringify(sampleCompanies));
        }
      } catch (error) {
        console.error('Error loading companies:', error);
        setCompanies(sampleCompanies);
      } finally {
        setLoading(false);
      }
    };

    loadCompanies();
  }, []);

  // Save to local storage whenever companies change
  useEffect(() => {
    if (companies.length > 0 && !loading) {
      localStorage.setItem('sponsorflow_companies', JSON.stringify(companies));
    }
  }, [companies, loading]);

  // Create company
  const createCompany = useCallback((companyData: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newCompany: Company = {
      ...companyData,
      id: `company-${generateId()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setCompanies((prev) => [newCompany, ...prev]);
    return newCompany;
  }, []);

  // Update company
  const updateCompany = useCallback((id: string, updates: Partial<Company>) => {
    setCompanies((prev) =>
      prev.map((company) =>
        company.id === id
          ? { ...company, ...updates, updatedAt: new Date() }
          : company
      )
    );
  }, []);

  // Delete company
  const deleteCompany = useCallback((id: string) => {
    setCompanies((prev) => prev.filter((company) => company.id !== id));
    // Also remove associated contacts
    const contacts = JSON.parse(localStorage.getItem('sponsorflow_contacts') || '[]');
    const filteredContacts = contacts.filter((c: any) => c.companyId !== id);
    localStorage.setItem('sponsorflow_contacts', JSON.stringify(filteredContacts));
  }, []);

  // Get company by ID
  const getCompanyById = useCallback(
    (id: string): Company | undefined => {
      return companies.find((company) => company.id === id);
    },
    [companies]
  );

  // Get company with contacts
  const getCompanyWithContacts = useCallback(
    (id: string): CompanyWithContacts | undefined => {
      const company = companies.find((c) => c.id === id);
      if (!company) return undefined;

      const storedContacts = localStorage.getItem('sponsorflow_contacts');
      const allContacts = storedContacts ? JSON.parse(storedContacts) : sampleContacts;

      const companyContacts = allContacts
        .filter((c: any) => c.companyId === id)
        .map((c: any) => ({
          ...c,
          createdAt: new Date(c.createdAt),
          updatedAt: new Date(c.updatedAt),
        }));

      return {
        ...company,
        contacts: companyContacts,
      };
    },
    [companies]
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
