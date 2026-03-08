# Email Templates - Quick Reference

## Using Templates in Your Code

### 1. Import the Hook

```typescript
import { useTemplates } from '@/hooks/use-templates';

function MyComponent() {
  const { templates, createTemplate, updateTemplate, deleteTemplate } = useTemplates();

  // templates is an array of EmailTemplate objects
  // Use createTemplate, updateTemplate, deleteTemplate for CRUD operations
}
```

### 2. Working with Merge Fields

```typescript
import { useMergeFields } from '@/hooks/use-merge-fields';

function EmailPreview({ deal, template }) {
  const { replace, checkMissingFields } = useMergeFields({
    deal,
    senderName: 'John Doe',
    senderRole: 'Sponsorship Manager',
    organizationName: 'Tech Conference 2025',
    eventName: 'Annual Summit',
  });

  const subject = replace(template.subject);
  const body = replace(template.body);
  const missing = checkMissingFields(template.body);

  return (
    <div>
      <h3>{subject}</h3>
      <p>{body}</p>
      {missing.length > 0 && <p>Missing: {missing.join(', ')}</p>}
    </div>
  );
}
```

### 3. Direct Merge Field Replacement

```typescript
import { replaceMergeFields, validateMergeFields } from '@/lib/merge-fields';

// Replace merge fields
const text = "Hello {{contact_first_name}}, welcome to {{organization_name}}!";
const data = {
  contact_first_name: "Jane",
  organization_name: "Tech Conf 2025"
};
const result = replaceMergeFields(text, data);
// "Hello Jane, welcome to Tech Conf 2025!"

// Validate merge fields
const errors = validateMergeFields("Hello {{unknown_field}}!");
// ["Unknown merge field: {{unknown_field}}"]
```

### 4. Available Merge Fields

```typescript
import { AVAILABLE_MERGE_FIELDS } from '@/lib/merge-fields';

AVAILABLE_MERGE_FIELDS.forEach(field => {
  console.log(`${field.field}: ${field.description}`);
  // company_name: The name of the sponsor company
  // contact_name: Full name of the contact person
  // etc.
});
```

### 5. Create a Template Programmatically

```typescript
import { useTemplates } from '@/hooks/use-templates';
import { TemplateCategory } from '@/types/email';

function CreateTemplateExample() {
  const { createTemplate } = useTemplates();

  const newTemplate = createTemplate({
    name: "Quick Follow-up",
    subject: "Re: Partnership with {{company_name}}",
    body: `Hello {{contact_first_name}},

I wanted to follow up on our previous conversation about {{event_name}}.

Best regards,
{{sender_name}}`,
    category: TemplateCategory.FOLLOW_UP,
  });

  console.log('Created:', newTemplate.id);
}
```

### 6. Get Templates by Category

```typescript
import { useTemplates } from '@/hooks/use-templates';
import { TemplateCategory } from '@/types/email';

function TemplateSelector() {
  const { getTemplatesByCategory } = useTemplates();

  const followUpTemplates = getTemplatesByCategory(TemplateCategory.FOLLOW_UP);
  const outreachTemplates = getTemplatesByCategory(TemplateCategory.INITIAL_OUTREACH);

  return (
    <div>
      <h3>Follow-up Templates: {followUpTemplates.length}</h3>
      <h3>Outreach Templates: {outreachTemplates.length}</h3>
    </div>
  );
}
```

### 7. Track Template Usage

```typescript
import { useTemplates } from '@/hooks/use-templates';

function SendEmail({ templateId }) {
  const { incrementUsage, getTemplate } = useTemplates();

  const template = getTemplate(templateId);

  const handleSend = async () => {
    // Send email logic here

    // Increment usage count
    incrementUsage(templateId);
  };

  return <button onClick={handleSend}>Send Email (used {template?.usage_count} times)</button>;
}
```

### 8. Category Labels and Colors

```typescript
import { getCategoryLabel, getCategoryColor } from '@/lib/merge-fields';
import { Badge } from '@/components/ui/badge';

function CategoryBadge({ category }) {
  return (
    <Badge className={getCategoryColor(category)}>
      {getCategoryLabel(category)}
    </Badge>
  );
}
```

### 9. Using SendEmailDialog Component

```typescript
import { SendEmailDialog } from '@/components/templates/send-email-dialog';
import { useState } from 'react';

function DealActions({ deal }) {
  const [showEmailDialog, setShowEmailDialog] = useState(false);

  return (
    <>
      <button onClick={() => setShowEmailDialog(true)}>
        Send Email
      </button>

      <SendEmailDialog
        open={showEmailDialog}
        onOpenChange={setShowEmailDialog}
        deal={deal}
      />
    </>
  );
}
```

### 10. Using TemplateForm Component

```typescript
import { TemplateForm } from '@/components/templates/template-form';
import { TemplateFormData } from '@/types/email';

function CreateTemplate() {
  const handleSubmit = (data: TemplateFormData) => {
    console.log('New template:', data);
    // Create template logic
  };

  return (
    <TemplateForm
      onSubmit={handleSubmit}
      submitLabel="Create Template"
    />
  );
}
```

## TypeScript Types

### EmailTemplate

```typescript
interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: TemplateCategory;
  is_default: boolean;
  usage_count: number;
  created_at: Date;
  updated_at: Date;
  user_id?: string;
}
```

### TemplateCategory

```typescript
enum TemplateCategory {
  INITIAL_OUTREACH = 'initial_outreach',
  FOLLOW_UP = 'follow_up',
  MEETING_REQUEST = 'meeting_request',
  THANK_YOU = 'thank_you',
  CUSTOM = 'custom',
}
```

### MergeFieldData

```typescript
interface MergeFieldData {
  company_name?: string;
  contact_name?: string;
  contact_first_name?: string;
  organization_name?: string;
  sender_name?: string;
  sender_role?: string;
  amount?: string;
  event_name?: string;
  deadline?: string;
}
```

## Common Patterns

### Pattern 1: Template Selection with Preview

```typescript
function TemplateSelector({ deal }) {
  const { templates } = useTemplates();
  const [selected, setSelected] = useState<EmailTemplate | null>(null);
  const { replace } = useMergeFields({ deal });

  return (
    <div>
      <select onChange={(e) => {
        const template = templates.find(t => t.id === e.target.value);
        setSelected(template || null);
      }}>
        {templates.map(t => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </select>

      {selected && (
        <div>
          <h3>{replace(selected.subject)}</h3>
          <p>{replace(selected.body)}</p>
        </div>
      )}
    </div>
  );
}
```

### Pattern 2: Template Duplication

```typescript
function TemplateDuplicator({ templateId }) {
  const { duplicateTemplate, getTemplate } = useTemplates();

  const handleDuplicate = () => {
    const newTemplate = duplicateTemplate(templateId);
    console.log('Duplicated:', newTemplate.id);
  };

  const template = getTemplate(templateId);

  return (
    <button onClick={handleDuplicate}>
      Duplicate "{template?.name}"
    </button>
  );
}
```

### Pattern 3: Conditional Merge Fields

```typescript
function EmailBuilder({ deal }) {
  const { replace, checkMissingFields } = useMergeFields({
    deal,
    // Some fields might be optional
    eventName: deal.eventName,
  });

  const template = "Hello {{contact_first_name}}! {{event_name}} is coming up!";
  const missing = checkMissingFields(template);

  if (missing.includes('event_name')) {
    // Handle missing field
    return <p>Please set an event name first</p>;
  }

  return <p>{replace(template)}</p>;
}
```

### Pattern 4: Export/Import Templates

```typescript
function TemplateExporter() {
  const { templates } = useTemplates();

  const exportTemplates = () => {
    const json = JSON.stringify(templates, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `templates-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return <button onClick={exportTemplates}>Export Templates</button>;
}
```

## Navigation Routes

- `/templates` - Template library (list all templates)
- `/templates/new` - Create new template
- `/templates/[id]` - Edit template by ID

## Component Props Reference

### TemplateForm
```typescript
interface TemplateFormProps {
  initialData?: Partial<TemplateFormData>;
  onSubmit: (data: TemplateFormData) => void;
  onCancel?: () => void;
  submitLabel?: string;
}
```

### TemplateCard
```typescript
interface TemplateCardProps {
  template: EmailTemplate;
  onEdit?: (template: EmailTemplate) => void;
  onDelete?: (templateId: string) => void;
  onDuplicate?: (template: EmailTemplate) => void;
  onUse?: (template: EmailTemplate) => void;
}
```

### TemplateList
```typescript
interface TemplateListProps {
  templates: EmailTemplate[];
  onEdit?: (template: EmailTemplate) => void;
  onDelete?: (templateId: string) => void;
  onDuplicate?: (template: EmailTemplate) => void;
  onUse?: (template: EmailTemplate) => void;
}
```

### SendEmailDialog
```typescript
interface SendEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deal: Deal;
}
```

## Default Templates

Access default templates:
```typescript
import { getDefaultTemplates } from '@/lib/default-templates';

const defaults = getDefaultTemplates();
// Returns 5 default templates (Initial Outreach, Follow-up #1, Follow-up #2, Meeting Request, Thank You)
```

## Storage Key

Templates are stored in localStorage with key:
```typescript
const STORAGE_KEY = 'sponsorflow_templates';
```

To migrate to API, update the `useTemplates` hook to replace localStorage calls with API calls.
