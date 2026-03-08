'use client';

import { useState, useMemo } from 'react';
import { EmailTemplate, TemplateCategory } from '@/types/email';
import { TemplateCard } from './template-card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Inbox } from 'lucide-react';
import { getCategoryLabel } from '@/lib/merge-fields';

interface TemplateListProps {
  templates: EmailTemplate[];
  onEdit?: (template: EmailTemplate) => void;
  onDelete?: (templateId: string) => void;
  onDuplicate?: (template: EmailTemplate) => void;
  onUse?: (template: EmailTemplate) => void;
}

export function TemplateList({
  templates,
  onEdit,
  onDelete,
  onDuplicate,
  onUse,
}: TemplateListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      // Category filter
      if (selectedCategory !== 'all' && template.category !== selectedCategory) {
        return false;
      }

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          template.name.toLowerCase().includes(query) ||
          template.subject.toLowerCase().includes(query) ||
          template.body.toLowerCase().includes(query)
        );
      }

      return true;
    });
  }, [templates, selectedCategory, searchQuery]);

  // Count templates by category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: templates.length,
    };

    Object.values(TemplateCategory).forEach((category) => {
      counts[category] = templates.filter((t) => t.category === category).length;
    });

    return counts;
  }, [templates]);

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type="search"
          placeholder="Search templates by name, subject, or content..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category Tabs */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="all" className="gap-2">
            All Templates
            <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs">
              {categoryCounts.all}
            </span>
          </TabsTrigger>
          {Object.values(TemplateCategory).map((category) => (
            <TabsTrigger key={category} value={category} className="gap-2">
              {getCategoryLabel(category)}
              <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs">
                {categoryCounts[category] || 0}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-12">
              <Inbox className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No templates found
              </h3>
              <p className="text-gray-500">
                {searchQuery
                  ? 'Try adjusting your search query'
                  : 'Create your first template to get started'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onDuplicate={onDuplicate}
                  onUse={onUse}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
