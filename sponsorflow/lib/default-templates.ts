/**
 * Default email templates for SponsorFlow
 * Based on the technical blueprint templates
 */

import { EmailTemplate, TemplateCategory } from '@/types/email';

export const DEFAULT_TEMPLATES: Omit<EmailTemplate, 'id' | 'created_at' | 'updated_at' | 'user_id'>[] = [
  {
    name: 'Initial Outreach (French)',
    subject: 'Opportunité de partenariat - {{event_name}}',
    body: `Bonjour {{contact_first_name}},

Je m'appelle {{sender_name}}, {{sender_role}} pour {{organization_name}}.

Je vous contacte car {{company_name}} pourrait être un partenaire idéal pour notre prochain événement, {{event_name}}.

Nous avons identifié {{company_name}} comme un acteur clé dans votre secteur, et nous pensons qu'un partenariat pourrait apporter une grande valeur aux deux parties.

Notre événement attire plus de 500 professionnels de l'industrie et offre une excellente visibilité pour nos sponsors.

Seriez-vous disponible pour un appel de 15 minutes la semaine prochaine pour discuter des opportunités de partenariat ?

Cordialement,
{{sender_name}}
{{sender_role}}
{{organization_name}}`,
    category: TemplateCategory.INITIAL_OUTREACH,
    is_default: true,
    usage_count: 0,
  },
  {
    name: 'Follow-up #1 (1 week)',
    subject: 'Re: Opportunité de partenariat - {{event_name}}',
    body: `Bonjour {{contact_first_name}},

Je fais suite à mon message de la semaine dernière concernant une opportunité de partenariat entre {{company_name}} et {{organization_name}}.

Je comprends que vous êtes probablement très occupé(e), mais je voulais m'assurer que mon message vous soit bien parvenu.

Pour vous donner plus de contexte, notre package de sponsorship à {{amount}} offre :
- Stand premium lors de l'événement
- Logo sur tous nos supports de communication
- Session de présentation de 20 minutes
- Accès VIP pour votre équipe

Auriez-vous quelques minutes cette semaine pour en discuter ?

Bien cordialement,
{{sender_name}}
{{sender_role}}
{{organization_name}}`,
    category: TemplateCategory.FOLLOW_UP,
    is_default: true,
    usage_count: 0,
  },
  {
    name: 'Follow-up #2 (2 weeks)',
    subject: 'Dernière opportunité - {{event_name}}',
    body: `Bonjour {{contact_first_name}},

Je me permets de vous recontacter une dernière fois concernant le partenariat pour {{event_name}}.

Les places de sponsors se remplissent rapidement et il ne reste que quelques opportunités premium disponibles.

La date limite pour confirmer votre participation est le {{deadline}}.

Si le timing n'est pas bon pour cette année, je serais ravi(e) de garder le contact pour de futures opportunités.

Faites-moi savoir si vous souhaitez en discuter.

Cordialement,
{{sender_name}}
{{sender_role}}
{{organization_name}}`,
    category: TemplateCategory.FOLLOW_UP,
    is_default: true,
    usage_count: 0,
  },
  {
    name: 'Meeting Request',
    subject: 'Proposition de rencontre - {{event_name}}',
    body: `Bonjour {{contact_first_name}},

Suite à nos échanges précédents, j'aimerais vous proposer une rencontre pour discuter en détail du partenariat entre {{company_name}} et {{organization_name}}.

Je suis disponible :
- Mardi prochain à 14h
- Mercredi à 10h
- Jeudi à 15h

La réunion durera environ 30 minutes et nous pourrons :
- Présenter {{event_name}} en détail
- Discuter de vos objectifs marketing
- Personnaliser un package de sponsorship adapté à vos besoins

Quelle date vous conviendrait le mieux ?

Au plaisir de vous rencontrer,
{{sender_name}}
{{sender_role}}
{{organization_name}}`,
    category: TemplateCategory.MEETING_REQUEST,
    is_default: true,
    usage_count: 0,
  },
  {
    name: 'Thank You / Confirmation',
    subject: 'Merci pour votre engagement - {{event_name}}',
    body: `Bonjour {{contact_first_name}},

Je tenais à vous remercier chaleureusement pour l'engagement de {{company_name}} en tant que sponsor de {{event_name}}.

Votre soutien à hauteur de {{amount}} nous permettra de créer un événement exceptionnel pour tous les participants.

Prochaines étapes :
1. Vous recevrez le contrat de sponsoring d'ici 48h
2. Une fois signé, nous commencerons la promotion de votre participation
3. Notre équipe vous contactera pour organiser les détails logistiques

N'hésitez pas à me contacter si vous avez des questions.

Nous sommes ravis de ce partenariat !

Cordialement,
{{sender_name}}
{{sender_role}}
{{organization_name}}`,
    category: TemplateCategory.THANK_YOU,
    is_default: true,
    usage_count: 0,
  },
];

/**
 * Generate a unique ID for templates
 */
export function generateTemplateId(): string {
  return `tpl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get default templates with IDs and timestamps
 */
export function getDefaultTemplates(): EmailTemplate[] {
  const now = new Date();

  return DEFAULT_TEMPLATES.map((template, index) => ({
    ...template,
    id: `default_${index + 1}`,
    created_at: now,
    updated_at: now,
  }));
}

/**
 * Check if a template is a default template
 */
export function isDefaultTemplate(templateId: string): boolean {
  return templateId.startsWith('default_');
}
