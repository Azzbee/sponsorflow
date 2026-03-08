'use client';

import { Contact } from '@/types/company';
import { ContactCard } from './contact-card';
import { EmptyState } from '@/components/shared/empty-state';
import { Users } from 'lucide-react';

interface ContactListProps {
  contacts: Contact[];
  onEdit?: (contact: Contact) => void;
  onDelete?: (contactId: string) => void;
  onSetPrimary?: (contactId: string) => void;
}

export function ContactList({
  contacts,
  onEdit,
  onDelete,
  onSetPrimary,
}: ContactListProps) {
  // Sort contacts: primary first, then alphabetically by name
  const sortedContacts = [...contacts].sort((a, b) => {
    if (a.isPrimary && !b.isPrimary) return -1;
    if (!a.isPrimary && b.isPrimary) return 1;
    return a.name.localeCompare(b.name);
  });

  if (contacts.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No contacts yet"
        description="Add a contact to start managing your company relationships."
      />
    );
  }

  return (
    <div className="space-y-3">
      {sortedContacts.map((contact) => (
        <ContactCard
          key={contact.id}
          contact={contact}
          onEdit={onEdit}
          onDelete={onDelete}
          onSetPrimary={onSetPrimary}
        />
      ))}
    </div>
  );
}
