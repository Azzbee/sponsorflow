'use client';

import { useState } from 'react';
import { useCompanies } from '@/hooks/use-companies';
import { useContacts } from '@/hooks/use-contacts';
import { CompanyList } from '@/components/companies/company-list';
import { CompanyForm } from '@/components/companies/company-form';
import { Company, CompanySize } from '@/types/company';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Building2, Plus } from 'lucide-react';
import { ListSkeleton } from '@/components/skeletons';

export default function CompaniesPage() {
  const {
    companies,
    loading,
    filters,
    setFilters,
    createCompany,
    updateCompany,
    deleteCompany,
    getIndustries,
  } = useCompanies();

  const { allContacts } = useContacts();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | undefined>();

  // Calculate contact counts for each company
  const contactCounts = allContacts.reduce((acc, contact) => {
    acc[contact.companyId] = (acc[contact.companyId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Handle form submission
  const handleSubmit = (data: Partial<Company>) => {
    if (editingCompany) {
      updateCompany(editingCompany.id, data);
    } else {
      createCompany(data as Omit<Company, 'id' | 'createdAt' | 'updatedAt'>);
    }
    setIsFormOpen(false);
    setEditingCompany(undefined);
  };

  // Handle edit
  const handleEdit = (company: Company) => {
    setEditingCompany(company);
    setIsFormOpen(true);
  };

  // Handle close
  const handleClose = () => {
    setIsFormOpen(false);
    setEditingCompany(undefined);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Companies</h1>
              <p className="text-gray-600">
                Manage your sponsorship prospects and partners
              </p>
            </div>
          </div>
        </div>
        <ListSkeleton count={8} showAvatar={false} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Building2 className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Companies</h1>
            <p className="text-gray-600">
              Manage your sponsorship prospects and partners
            </p>
          </div>
        </div>

        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Company
        </Button>
      </div>

      {/* Company List */}
      <CompanyList
        companies={companies}
        contactCounts={contactCounts}
        searchQuery={filters.searchQuery}
        onSearchChange={(query) => setFilters({ ...filters, searchQuery: query })}
        industryFilter={filters.industry}
        onIndustryChange={(industry) => setFilters({ ...filters, industry })}
        sizeFilter={filters.size}
        onSizeChange={(size) => setFilters({ ...filters, size })}
        industries={getIndustries()}
        onEdit={handleEdit}
        onDelete={deleteCompany}
      />

      {/* Company Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <CompanyForm
            company={editingCompany}
            onSubmit={handleSubmit}
            onCancel={handleClose}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
