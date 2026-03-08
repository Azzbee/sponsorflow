/**
 * Example usage of CompanyDetail with relationship tracking
 * This file demonstrates how to integrate the new relationship tracking features
 */

'use client';

import { useState, useEffect } from 'react';
import { CompanyDetail } from './company-detail';
import { useCompanies } from '@/hooks/use-companies';
import { TeamMember } from '@/types/team';

// Example team members data
const sampleTeamMembers: TeamMember[] = [
  {
    id: 'member-1',
    userId: 'user-1',
    organizationId: 'org-1',
    email: 'john@example.com',
    name: 'John Doe',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    role: 'admin',
    status: 'active',
    presenceStatus: 'online',
    lastSeenAt: new Date(),
    joinedAt: new Date('2024-01-01'),
    invitedBy: 'system',
  },
  {
    id: 'member-2',
    userId: 'user-2',
    organizationId: 'org-1',
    email: 'jane@example.com',
    name: 'Jane Smith',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
    role: 'member',
    status: 'active',
    presenceStatus: 'online',
    lastSeenAt: new Date(),
    joinedAt: new Date('2024-01-15'),
    invitedBy: 'user-1',
  },
  {
    id: 'member-3',
    userId: 'user-3',
    organizationId: 'org-1',
    email: 'bob@example.com',
    name: 'Bob Johnson',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
    role: 'member',
    status: 'active',
    presenceStatus: 'away',
    lastSeenAt: new Date(Date.now() - 3600000),
    joinedAt: new Date('2024-02-01'),
    invitedBy: 'user-1',
  },
];

interface CompanyDetailExampleProps {
  companyId: string;
  currentUserId?: string;
  onEdit?: () => void;
  onAddContact?: () => void;
}

export function CompanyDetailExample({
  companyId,
  currentUserId = 'user-1',
  onEdit,
  onAddContact,
}: CompanyDetailExampleProps) {
  const { getCompanyWithContacts } = useCompanies();
  const [companyData, setCompanyData] = useState<any>(null);

  useEffect(() => {
    // Load company with contacts
    const data = getCompanyWithContacts(companyId);
    setCompanyData(data);
  }, [companyId, getCompanyWithContacts]);

  if (!companyData) {
    return <div>Loading...</div>;
  }

  return (
    <CompanyDetail
      company={companyData}
      contacts={companyData.contacts || []}
      dealCount={companyData.dealCount}
      teamMembers={sampleTeamMembers}
      currentUserId={currentUserId}
      onEdit={onEdit}
      onAddContact={onAddContact}
      onEditContact={(contact) => {
        console.log('Edit contact:', contact);
      }}
      onDeleteContact={(contactId) => {
        console.log('Delete contact:', contactId);
      }}
      onSetPrimaryContact={(contactId) => {
        console.log('Set primary contact:', contactId);
      }}
    />
  );
}

/**
 * Usage in a page:
 *
 * import { CompanyDetailExample } from '@/components/companies/company-detail-example';
 *
 * export default function CompanyPage({ params }: { params: { id: string } }) {
 *   return (
 *     <div className="container mx-auto py-8">
 *       <CompanyDetailExample
 *         companyId={params.id}
 *         currentUserId="user-1"
 *         onEdit={() => router.push(`/companies/${params.id}/edit`)}
 *         onAddContact={() => router.push(`/companies/${params.id}/contacts/new`)}
 *       />
 *     </div>
 *   );
 * }
 */
