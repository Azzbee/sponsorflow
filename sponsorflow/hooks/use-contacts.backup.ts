'use client';

import { useState, useEffect, useCallback } from 'react';
import { Contact } from '@/types/company';
import { sampleContacts } from '@/lib/sample-companies';
import { generateId } from '@/lib/utils';

export function useContacts(companyId?: string) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);

  // Load initial data
  useEffect(() => {
    const loadContacts = async () => {
      setLoading(true);
      try {
        // In a real app, this would be an API call
        const storedContacts = localStorage.getItem('sponsorflow_contacts');
        if (storedContacts) {
          const parsed = JSON.parse(storedContacts);
          // Convert date strings back to Date objects
          const contactsWithDates = parsed.map((c: any) => ({
            ...c,
            createdAt: new Date(c.createdAt),
            updatedAt: new Date(c.updatedAt),
          }));
          setContacts(contactsWithDates);
        } else {
          setContacts(sampleContacts);
          localStorage.setItem('sponsorflow_contacts', JSON.stringify(sampleContacts));
        }
      } catch (error) {
        console.error('Error loading contacts:', error);
        setContacts(sampleContacts);
      } finally {
        setLoading(false);
      }
    };

    loadContacts();
  }, []);

  // Save to local storage whenever contacts change
  useEffect(() => {
    if (contacts.length > 0 && !loading) {
      localStorage.setItem('sponsorflow_contacts', JSON.stringify(contacts));
    }
  }, [contacts, loading]);

  // Create contact
  const createContact = useCallback((contactData: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newContact: Contact = {
      ...contactData,
      id: `contact-${generateId()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setContacts((prev) => [...prev, newContact]);
    return newContact;
  }, []);

  // Update contact
  const updateContact = useCallback((id: string, updates: Partial<Contact>) => {
    setContacts((prev) =>
      prev.map((contact) =>
        contact.id === id
          ? { ...contact, ...updates, updatedAt: new Date() }
          : contact
      )
    );
  }, []);

  // Delete contact
  const deleteContact = useCallback((id: string) => {
    setContacts((prev) => prev.filter((contact) => contact.id !== id));
  }, []);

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
  const setPrimaryContact = useCallback((contactId: string) => {
    setContacts((prev) => {
      const contact = prev.find((c) => c.id === contactId);
      if (!contact) return prev;

      return prev.map((c) => ({
        ...c,
        isPrimary: c.id === contactId ? true : c.companyId === contact.companyId ? false : c.isPrimary,
        updatedAt: new Date(),
      }));
    });
  }, []);

  // Filter contacts by company if companyId is provided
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
