'use client';

import { Company, Contact } from '@/types/company';
import { TeamMember } from '@/types/team';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Building2,
  MapPin,
  Globe,
  FileText,
  Calendar,
  Users,
  Edit,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ContactList } from '@/components/contacts/contact-list';
import { RelationshipTracker } from './relationship-tracker';

interface CompanyDetailProps {
  company: Company;
  contacts: Contact[];
  dealCount?: number;
  teamMembers?: TeamMember[];
  currentUserId?: string;
  onEdit?: () => void;
  onAddContact?: () => void;
  onEditContact?: (contact: Contact) => void;
  onDeleteContact?: (contactId: string) => void;
  onSetPrimaryContact?: (contactId: string) => void;
}

export function CompanyDetail({
  company,
  contacts,
  dealCount = 0,
  teamMembers = [],
  currentUserId,
  onEdit,
  onAddContact,
  onEditContact,
  onDeleteContact,
  onSetPrimaryContact,
}: CompanyDetailProps) {
  return (
    <div className="space-y-6">
      {/* Company Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-2xl">{company.name}</CardTitle>
                {company.industry && (
                  <p className="text-gray-600 mt-1">{company.industry}</p>
                )}
                {company.size && (
                  <Badge variant="secondary" className="mt-2">
                    {company.size.charAt(0).toUpperCase() + company.size.slice(1)}
                  </Badge>
                )}
              </div>
            </div>
            {onEdit && (
              <Button variant="outline" onClick={onEdit}>
                <Edit className="w-4 h-4 mr-2" />
                Edit Company
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Company Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Location */}
            {company.location && (
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Location</p>
                  <p className="text-sm text-gray-600">{company.location}</p>
                </div>
              </div>
            )}

            {/* Website */}
            {company.website && (
              <div className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Website</p>
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    {company.website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              </div>
            )}

            {/* Created Date */}
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-700">Created</p>
                <p className="text-sm text-gray-600">
                  {formatDate(company.createdAt)}
                </p>
              </div>
            </div>

            {/* Contact & Deal Count */}
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-700">Stats</p>
                <p className="text-sm text-gray-600">
                  {contacts.length} {contacts.length === 1 ? 'contact' : 'contacts'}
                  {dealCount > 0 && `, ${dealCount} ${dealCount === 1 ? 'deal' : 'deals'}`}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          {company.description && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-400" />
                  <p className="text-sm font-medium text-gray-700">Description</p>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {company.description}
                </p>
              </div>
            </>
          )}

          {/* Notes */}
          {company.notes && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-400" />
                  <p className="text-sm font-medium text-gray-700">Internal Notes</p>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg">
                  {company.notes}
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Relationship Tracker */}
      {teamMembers.length > 0 && (
        <RelationshipTracker
          companyId={company.id}
          companyName={company.name}
          teamMembers={teamMembers}
          currentUserId={currentUserId}
        />
      )}

      {/* Contacts Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Contacts</CardTitle>
            {onAddContact && (
              <Button onClick={onAddContact}>
                <Users className="w-4 h-4 mr-2" />
                Add Contact
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <ContactList
            contacts={contacts}
            onEdit={onEditContact}
            onDelete={onDeleteContact}
            onSetPrimary={onSetPrimaryContact}
          />
        </CardContent>
      </Card>
    </div>
  );
}
