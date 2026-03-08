'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCompanies } from '@/hooks/use-companies';
import { useContacts } from '@/hooks/use-contacts';
import { CompanyDetail } from '@/components/companies/company-detail';
import { CompanyForm } from '@/components/companies/company-form';
import { ContactForm } from '@/components/contacts/contact-form';
import { Company, Contact } from '@/types/company';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Loading } from '@/components/shared/loading';
import Link from 'next/link';

interface CompanyDetailPageProps {
  params: {
    id: string;
  };
}

export default function CompanyDetailPage({ params }: CompanyDetailPageProps) {
  const router = useRouter();
  const { getCompanyWithContacts, updateCompany, loading: companiesLoading } = useCompanies();
  const {
    createContact,
    updateContact,
    deleteContact,
    setPrimaryContact,
  } = useContacts();

  const [companyData, setCompanyData] = useState<{
    company: Company;
    contacts: Contact[];
  } | null>(null);
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | undefined>();

  // Load company data
  useEffect(() => {
    const loadData = async () => {
      const data = await getCompanyWithContacts(params.id);
      if (data) {
        setCompanyData({
          company: data,
          contacts: data.contacts || [],
        });
      }
    };

    loadData();
    // Reload when contacts or companies change
    const interval = setInterval(loadData, 1000);
    return () => clearInterval(interval);
  }, [params.id, getCompanyWithContacts]);

  // Handle company update
  const handleUpdateCompany = async (data: Partial<Company>) => {
    await updateCompany(params.id, data);
    setIsEditingCompany(false);
    // Refresh data
    setTimeout(async () => {
      const updated = await getCompanyWithContacts(params.id);
      if (updated) {
        setCompanyData({
          company: updated,
          contacts: updated.contacts || [],
        });
      }
    }, 100);
  };

  // Handle contact operations
  const handleAddContact = async (data: Partial<Contact>) => {
    await createContact(data as Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>);
    setIsAddingContact(false);
    // Refresh data
    setTimeout(async () => {
      const updated = await getCompanyWithContacts(params.id);
      if (updated) {
        setCompanyData({
          company: updated,
          contacts: updated.contacts || [],
        });
      }
    }, 100);
  };

  const handleUpdateContact = async (data: Partial<Contact>) => {
    if (editingContact) {
      await updateContact(editingContact.id, data);
      setEditingContact(undefined);
      // Refresh data
      setTimeout(async () => {
        const updated = await getCompanyWithContacts(params.id);
        if (updated) {
          setCompanyData({
            company: updated,
            contacts: updated.contacts || [],
          });
        }
      }, 100);
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    await deleteContact(contactId);
    // Refresh data
    setTimeout(async () => {
      const updated = await getCompanyWithContacts(params.id);
      if (updated) {
        setCompanyData({
          company: updated,
          contacts: updated.contacts || [],
        });
      }
    }, 100);
  };

  const handleSetPrimaryContact = async (contactId: string) => {
    await setPrimaryContact(contactId);
    // Refresh data
    setTimeout(async () => {
      const updated = await getCompanyWithContacts(params.id);
      if (updated) {
        setCompanyData({
          company: updated,
          contacts: updated.contacts || [],
        });
      }
    }, 100);
  };

  const handleEditContact = (contact: Contact) => {
    setEditingContact(contact);
  };

  if (companiesLoading || !companyData) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <div>
        <Link href="/companies">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Companies
          </Button>
        </Link>
      </div>

      {/* Company Detail */}
      <CompanyDetail
        company={companyData.company}
        contacts={companyData.contacts}
        onEdit={() => setIsEditingCompany(true)}
        onAddContact={() => setIsAddingContact(true)}
        onEditContact={handleEditContact}
        onDeleteContact={handleDeleteContact}
        onSetPrimaryContact={handleSetPrimaryContact}
      />

      {/* Edit Company Dialog */}
      <Dialog open={isEditingCompany} onOpenChange={setIsEditingCompany}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <CompanyForm
            company={companyData.company}
            onSubmit={handleUpdateCompany}
            onCancel={() => setIsEditingCompany(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Add/Edit Contact Dialog */}
      <Dialog
        open={isAddingContact || !!editingContact}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddingContact(false);
            setEditingContact(undefined);
          }
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <ContactForm
            contact={editingContact}
            companyId={params.id}
            onSubmit={editingContact ? handleUpdateContact : handleAddContact}
            onCancel={() => {
              setIsAddingContact(false);
              setEditingContact(undefined);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
