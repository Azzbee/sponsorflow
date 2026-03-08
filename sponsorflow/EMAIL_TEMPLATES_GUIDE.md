# Email Template System Guide

Complete email template system with merge field support for SponsorFlow.

## Overview

The email template system allows you to:
- Create and manage reusable email templates
- Use merge fields for personalization (e.g., `{{company_name}}`, `{{contact_name}}`)
- Organize templates by category (Initial Outreach, Follow-up, Meeting Request, Thank You, Custom)
- Preview templates with sample data before sending
- Send personalized emails directly from deal cards
- Track template usage statistics

## File Structure

```
/types/email.ts                          # TypeScript types for templates
/lib/merge-fields.ts                     # Merge field utilities
/lib/default-templates.ts                # Default template definitions
/components/templates/
  ├── template-form.tsx                  # Form for creating/editing templates
  ├── template-preview.tsx               # Live preview with merge field replacement
  ├── merge-field-helper.tsx             # Helper to insert merge fields
  ├── template-card.tsx                  # Template card for list view
  ├── template-list.tsx                  # List of templates with categories
  └── send-email-dialog.tsx              # Dialog for sending emails from deals
/app/(dashboard)/templates/
  ├── page.tsx                           # Template library page
  ├── new/page.tsx                       # Create new template page
  └── [id]/page.tsx                      # Edit template page
/hooks/
  ├── use-templates.ts                   # CRUD operations for templates
  └── use-merge-fields.ts                # Merge field operations
```

## Types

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

### MergeField
```typescript
interface MergeField {
  field: string;
  description: string;
  example: string;
}
```

## Available Merge Fields

| Merge Field | Description | Example |
|-------------|-------------|---------|
| `{{company_name}}` | The name of the sponsor company | Acme Corporation |
| `{{contact_name}}` | Full name of the contact person | John Doe |
| `{{contact_first_name}}` | First name of the contact person | John |
| `{{organization_name}}` | Your organization name | Tech Conference 2025 |
| `{{sender_name}}` | Name of the person sending the email | Jane Smith |
| `{{sender_role}}` | Role/title of the sender | Sponsorship Manager |
| `{{amount}}` | Sponsorship amount | €5,000 |
| `{{event_name}}` | Name of the event | Annual Tech Summit |
| `{{deadline}}` | Deadline or date | December 31, 2025 |

## Default Templates

The system comes with 5 pre-configured default templates based on the technical blueprint:

1. **Initial Outreach (French)** - First contact with potential sponsors
2. **Follow-up #1 (1 week)** - First follow-up after one week
3. **Follow-up #2 (2 weeks)** - Second follow-up with deadline urgency
4. **Meeting Request** - Request for a meeting with time options
5. **Thank You / Confirmation** - Thank you message after commitment

All default templates include appropriate merge fields and are written in French (as per the blueprint).

## Usage

### Creating a Template

1. Navigate to `/templates` page
2. Click "New Template" button
3. Fill in the form:
   - Template Name: Descriptive name for the template
   - Category: Select appropriate category
   - Subject Line: Email subject (can include merge fields)
   - Email Body: Email content (can include merge fields)
4. Use the "Insert Merge Field" button to add merge fields
5. Preview the template with sample data
6. Click "Create Template"

### Editing a Template

1. Navigate to `/templates` page
2. Click on a template card
3. Click "Edit" from the dropdown menu
4. Update the template fields
5. Click "Save Changes"

### Sending an Email from a Deal

1. Navigate to the Pipeline page
2. Hover over a deal card
3. Click the Mail icon button
4. Select a template from the dialog
5. Review the preview with merged data
6. Enter recipient email
7. Click "Send Email"

The system will:
- Replace all merge fields with actual deal data
- Increment the template usage count
- Prepare the email for sending (Resend integration pending)

## Components

### TemplateForm
Form component for creating and editing templates.

**Props:**
- `initialData?: Partial<TemplateFormData>` - Initial form values
- `onSubmit: (data: TemplateFormData) => void` - Submit handler
- `onCancel?: () => void` - Cancel handler
- `submitLabel?: string` - Submit button label

**Features:**
- Real-time merge field insertion
- Validation of merge field syntax
- Live preview with sample data
- Multiline textarea support

### TemplatePreview
Live preview component that shows how the email will look with actual data.

**Props:**
- `subject: string` - Email subject with merge fields
- `body: string` - Email body with merge fields

**Features:**
- Editable sample data for all detected merge fields
- Toggle between preview and raw view
- Email-style preview layout
- Warning for detected merge fields

### MergeFieldHelper
Helper component for inserting merge fields into text.

**Props:**
- `onInsert: (field: string) => void` - Callback when field is selected

**Features:**
- Dropdown menu with all available merge fields
- Quick insert buttons for common fields
- Field descriptions and examples
- Keyboard-friendly

### TemplateCard
Card component for displaying template information.

**Props:**
- `template: EmailTemplate` - Template to display
- `onEdit?: (template: EmailTemplate) => void` - Edit handler
- `onDelete?: (templateId: string) => void` - Delete handler
- `onDuplicate?: (template: EmailTemplate) => void` - Duplicate handler
- `onUse?: (template: EmailTemplate) => void` - Use template handler

**Features:**
- Category badge
- Default template indicator
- Usage count
- Subject and body preview
- Quick actions menu

### TemplateList
List component for displaying and filtering templates.

**Props:**
- `templates: EmailTemplate[]` - Array of templates
- `onEdit?: (template: EmailTemplate) => void` - Edit handler
- `onDelete?: (templateId: string) => void` - Delete handler
- `onDuplicate?: (template: EmailTemplate) => void` - Duplicate handler
- `onUse?: (template: EmailTemplate) => void` - Use template handler

**Features:**
- Search by name, subject, or content
- Filter by category
- Category counts
- Empty state handling
- Grid layout

### SendEmailDialog
Dialog for sending emails from deal cards.

**Props:**
- `open: boolean` - Dialog open state
- `onOpenChange: (open: boolean) => void` - Open state handler
- `deal: Deal` - Deal to send email for

**Features:**
- Template selection by category
- Deal information display
- Live preview with merged data
- Missing field warnings
- Email preparation (Resend integration pending)

## Hooks

### useTemplates()
Hook for managing email templates (CRUD operations).

**Returns:**
```typescript
{
  templates: EmailTemplate[];
  loading: boolean;
  createTemplate: (data: TemplateFormData) => EmailTemplate;
  updateTemplate: (id: string, data: Partial<TemplateFormData>) => EmailTemplate;
  deleteTemplate: (id: string) => void;
  duplicateTemplate: (id: string) => EmailTemplate;
  incrementUsage: (id: string) => void;
  getTemplate: (id: string) => EmailTemplate | undefined;
  getTemplatesByCategory: (category: string) => EmailTemplate[];
  resetToDefaults: () => void;
}
```

**Storage:**
- Currently uses localStorage for persistence
- Key: `sponsorflow_templates`
- Can be upgraded to API/database later

### useMergeFields(options)
Hook for working with merge fields.

**Options:**
```typescript
{
  deal?: Deal;
  senderName?: string;
  senderRole?: string;
  organizationName?: string;
  eventName?: string;
}
```

**Returns:**
```typescript
{
  mergeData: MergeFieldData;
  replace: (text: string) => string;
  extract: (text: string) => string[];
  validate: (text: string) => string[];
  checkMissingFields: (text: string) => string[];
}
```

## Library Functions

### replaceMergeFields(text, data)
Replace all merge fields in text with actual data.

```typescript
const subject = "Hello {{contact_first_name}}!";
const result = replaceMergeFields(subject, { contact_first_name: "John" });
// "Hello John!"
```

### validateMergeFields(text)
Validate merge field syntax and check for unknown fields.

```typescript
const errors = validateMergeFields("Hello {{unknown_field}}!");
// ["Unknown merge field: {{unknown_field}}"]
```

### extractMergeFields(text)
Extract all merge fields from text.

```typescript
const fields = extractMergeFields("{{company_name}} - {{contact_name}}");
// ["company_name", "contact_name"]
```

### getCategoryLabel(category)
Get display label for a category.

```typescript
getCategoryLabel('initial_outreach'); // "Initial Outreach"
```

### getCategoryColor(category)
Get Tailwind CSS classes for category badge.

```typescript
getCategoryColor('initial_outreach'); // "bg-blue-100 text-blue-800"
```

## Navigation

A "Templates" navigation item has been added to the sidebar with the Mail icon.

## Deal Card Integration

The deal card now includes a "Send Email" button (Mail icon) that:
- Opens the SendEmailDialog
- Pre-fills merge fields with deal data
- Allows template selection
- Shows live preview with merged data
- Increments usage count when sending

## Future Enhancements

### Resend Integration
The system is designed to integrate with Resend for actual email sending:

1. Add Resend API key to environment variables
2. Create API route at `/api/emails/send`
3. Update SendEmailDialog to call the API
4. Track sent emails in database
5. Add email tracking (opens, clicks)

### Database Migration
Currently uses localStorage, but designed to easily migrate to database:

1. Create `email_templates` table in Supabase
2. Update `useTemplates` hook to use API calls
3. Add authentication for template ownership
4. Implement real-time sync across devices

### Additional Features
- Template variables (custom merge fields)
- Email scheduling
- A/B testing templates
- Template analytics (open rates, reply rates)
- Template sharing between team members
- Email sequence automation
- Attachment support
- HTML email templates with WYSIWYG editor

## Testing

To test the email template system:

1. Navigate to `/templates`
2. Explore the 5 default templates
3. Create a new custom template with merge fields
4. Preview the template with sample data
5. Go to Pipeline page
6. Click the Mail icon on a deal card
7. Select a template and review the merged data
8. Test the email preparation flow

## Notes

- All templates are currently stored in localStorage
- Default templates cannot be deleted (only duplicated and modified)
- Template usage count is incremented when sending emails
- Merge field syntax uses double curly braces: `{{field_name}}`
- Templates support multiline content
- French language templates are included by default
- Email sending is prepared but requires Resend integration to be completed

## Support

For questions or issues with the email template system, please refer to:
- Type definitions in `/types/email.ts`
- Library functions in `/lib/merge-fields.ts`
- Component implementations in `/components/templates/`
- Hook implementations in `/hooks/use-templates.ts` and `/hooks/use-merge-fields.ts`
