-- SponsorFlow Seed Data
-- Description: Default email templates and initial configuration

-- ============================================================================
-- DEFAULT EMAIL TEMPLATES (FRENCH)
-- ============================================================================

-- Template 1: Premier contact (First Contact)
INSERT INTO email_templates (
    organization_id,
    name,
    subject,
    body,
    category,
    is_global,
    variables
) VALUES (
    NULL,
    'Premier Contact - Sponsoring',
    'Opportunité de partenariat avec {{organization_name}}',
    'Bonjour {{contact_name}},

Je me permets de vous contacter au nom de {{organization_name}}, {{organization_type}} de {{school_name}}.

Nous organisons {{event_name}} qui se tiendra {{event_date}} et rassemblera {{attendee_count}} participants. Cet événement représente une excellente opportunité pour {{company_name}} de gagner en visibilité auprès de notre communauté étudiante.

Nous proposons plusieurs formules de partenariat adaptées à vos objectifs :
- Visibilité de votre marque lors de l''événement
- Stand de présentation
- Diffusion sur nos réseaux sociaux
- Opportunités de recrutement

Seriez-vous disponible pour un échange téléphonique la semaine prochaine afin d''explorer comment nous pourrions collaborer ?

Dans l''attente de votre retour,

Cordialement,
{{sender_name}}
{{sender_position}}
{{organization_name}}
{{sender_phone}}
{{sender_email}}',
    'first_contact',
    true,
    ARRAY['organization_name', 'organization_type', 'school_name', 'contact_name', 'company_name', 'event_name', 'event_date', 'attendee_count', 'sender_name', 'sender_position', 'sender_phone', 'sender_email']
);

-- Template 2: Relance après premier contact (Follow-up after first contact)
INSERT INTO email_templates (
    organization_id,
    name,
    subject,
    body,
    category,
    is_global,
    variables
) VALUES (
    NULL,
    'Relance Premier Contact',
    'Re: Opportunité de partenariat avec {{organization_name}}',
    'Bonjour {{contact_name}},

Je me permets de revenir vers vous concernant ma proposition de partenariat envoyée le {{first_contact_date}}.

Pour rappel, {{organization_name}} organise {{event_name}} le {{event_date}}, et nous pensons que {{company_name}} pourrait grandement bénéficier d''une collaboration avec notre association.

Auriez-vous eu l''occasion de consulter notre proposition ? Je reste à votre disposition pour toute question et pour organiser un rendez-vous si vous le souhaitez.

Je vous remercie pour votre attention.

Cordialement,
{{sender_name}}
{{sender_position}}
{{organization_name}}
{{sender_phone}}
{{sender_email}}',
    'follow_up',
    true,
    ARRAY['contact_name', 'organization_name', 'first_contact_date', 'event_name', 'event_date', 'company_name', 'sender_name', 'sender_position', 'sender_phone', 'sender_email']
);

-- Template 3: Suite à un appel téléphonique (After phone call)
INSERT INTO email_templates (
    organization_id,
    name,
    subject,
    body,
    category,
    is_global,
    variables
) VALUES (
    NULL,
    'Suite Appel Téléphonique',
    'Suite à notre échange - Partenariat {{organization_name}}',
    'Bonjour {{contact_name}},

Je vous remercie pour l''échange téléphonique de ce jour concernant notre projet de partenariat.

Comme convenu, je vous transmets en pièce jointe notre dossier de sponsoring détaillé qui présente :
- Les différentes formules de partenariat
- Les contreparties proposées
- Les éléments de visibilité
- Les retombées estimées

Pour résumer notre conversation :
{{call_summary}}

Les prochaines étapes seraient :
{{next_steps}}

N''hésitez pas à me contacter si vous avez des questions ou si vous souhaitez adapter notre proposition à vos besoins spécifiques.

Je reste à votre disposition.

Cordialement,
{{sender_name}}
{{sender_position}}
{{organization_name}}
{{sender_phone}}
{{sender_email}}',
    'follow_up',
    true,
    ARRAY['contact_name', 'organization_name', 'call_summary', 'next_steps', 'sender_name', 'sender_position', 'sender_phone', 'sender_email']
);

-- Template 4: Envoi du dossier de sponsoring (Sending sponsorship proposal)
INSERT INTO email_templates (
    organization_id,
    name,
    subject,
    body,
    category,
    is_global,
    variables
) VALUES (
    NULL,
    'Envoi Dossier de Sponsoring',
    'Dossier de partenariat {{organization_name}} - {{event_name}}',
    'Bonjour {{contact_name}},

Comme convenu, je vous transmets notre dossier de partenariat pour {{event_name}}.

Notre événement en quelques chiffres :
- Date : {{event_date}}
- Participants attendus : {{attendee_count}}
- Budget global : {{total_budget}}
- Portée sur les réseaux sociaux : {{social_reach}}

Nous proposons {{package_count}} formules de partenariat allant de {{min_amount}} à {{max_amount}}€, avec des contreparties adaptées à chaque niveau d''engagement.

Le dossier complet est disponible en pièce jointe. Je reste à votre entière disposition pour :
- Répondre à vos questions
- Adapter une formule à vos objectifs
- Organiser une présentation détaillée

Pourrions-nous planifier un échange la semaine du {{suggested_week}} pour discuter de votre éventuelle participation ?

Cordialement,
{{sender_name}}
{{sender_position}}
{{organization_name}}
{{sender_phone}}
{{sender_email}}',
    'proposal',
    true,
    ARRAY['contact_name', 'organization_name', 'event_name', 'event_date', 'attendee_count', 'total_budget', 'social_reach', 'package_count', 'min_amount', 'max_amount', 'suggested_week', 'sender_name', 'sender_position', 'sender_phone', 'sender_email']
);

-- Template 5: Relance après envoi dossier (Follow-up after proposal)
INSERT INTO email_templates (
    organization_id,
    name,
    subject,
    body,
    category,
    is_global,
    variables
) VALUES (
    NULL,
    'Relance Après Dossier',
    'Re: Dossier de partenariat {{organization_name}}',
    'Bonjour {{contact_name}},

Je me permets de revenir vers vous concernant le dossier de partenariat que je vous ai transmis le {{proposal_date}}.

Avez-vous pu prendre connaissance de notre proposition ? Y a-t-il des points sur lesquels vous souhaiteriez des éclaircissements ?

Je reste bien entendu à votre disposition pour adapter notre offre à vos contraintes et objectifs. Nous sommes très flexibles et ouverts à la discussion.

Seriez-vous disponible pour un point téléphonique cette semaine ?

Cordialement,
{{sender_name}}
{{sender_position}}
{{organization_name}}
{{sender_phone}}
{{sender_email}}',
    'follow_up',
    true,
    ARRAY['contact_name', 'organization_name', 'proposal_date', 'sender_name', 'sender_position', 'sender_phone', 'sender_email']
);

-- Template 6: Confirmation de partenariat (Partnership confirmation)
INSERT INTO email_templates (
    organization_id,
    name,
    subject,
    body,
    category,
    is_global,
    variables
) VALUES (
    NULL,
    'Confirmation Partenariat',
    'Confirmation de partenariat - {{organization_name}} x {{company_name}}',
    'Bonjour {{contact_name}},

Nous sommes ravis de confirmer le partenariat entre {{company_name}} et {{organization_name}} pour {{event_name}} !

Détails du partenariat :
- Formule : {{package_name}}
- Montant : {{amount}}€
- Contreparties : {{benefits}}

Prochaines étapes :
1. Signature de la convention de partenariat (ci-joint)
2. Réception des éléments de communication (logo, visuels)
3. Émission de la facture
4. Coordination pour la mise en place des contreparties

Je vous remercie pour votre confiance et me réjouis de cette collaboration. Je reviendrai vers vous dans les prochains jours avec la convention à signer et les informations nécessaires.

N''hésitez pas si vous avez la moindre question.

Excellente journée,

{{sender_name}}
{{sender_position}}
{{organization_name}}
{{sender_phone}}
{{sender_email}}',
    'confirmation',
    true,
    ARRAY['contact_name', 'company_name', 'organization_name', 'event_name', 'package_name', 'amount', 'benefits', 'sender_name', 'sender_position', 'sender_phone', 'sender_email']
);

-- Template 7: Remerciement après événement (Thank you after event)
INSERT INTO email_templates (
    organization_id,
    name,
    subject,
    body,
    category,
    is_global,
    variables
) VALUES (
    NULL,
    'Remerciement Post-Événement',
    'Merci pour votre soutien - Bilan {{event_name}}',
    'Bonjour {{contact_name}},

Au nom de toute l''équipe de {{organization_name}}, je tenais à vous remercier chaleureusement pour votre soutien dans le cadre de {{event_name}}.

Grâce à des partenaires comme {{company_name}}, l''événement a été un véritable succès :
- {{attendee_count}} participants
- {{satisfaction_rate}}% de satisfaction
- {{social_impressions}} impressions sur les réseaux sociaux
- {{media_coverage}} retombées médias

Vous trouverez ci-joint un bilan complet incluant :
- Les statistiques détaillées
- Les photos de l''événement
- Les retombées sur les réseaux sociaux
- Les témoignages des participants

Nous espérons avoir l''opportunité de renouveler cette collaboration pour nos prochains projets. Je reviendrai vers vous prochainement pour vous présenter nos événements à venir.

Encore merci pour votre confiance !

Cordialement,
{{sender_name}}
{{sender_position}}
{{organization_name}}
{{sender_phone}}
{{sender_email}}',
    'thank_you',
    true,
    ARRAY['contact_name', 'organization_name', 'event_name', 'company_name', 'attendee_count', 'satisfaction_rate', 'social_impressions', 'media_coverage', 'sender_name', 'sender_position', 'sender_phone', 'sender_email']
);

-- Template 8: Relance pour renouvellement (Renewal follow-up)
INSERT INTO email_templates (
    organization_id,
    name,
    subject,
    body,
    category,
    is_global,
    variables
) VALUES (
    NULL,
    'Proposition Renouvellement',
    'Renouvellement de partenariat - {{organization_name}}',
    'Bonjour {{contact_name}},

L''année dernière, {{company_name}} nous a fait confiance en soutenant {{last_event_name}}, et cette collaboration a été très appréciée de part et d''autre.

Cette année, nous organisons {{new_event_name}} qui se tiendra le {{event_date}}, et nous serions ravis de pouvoir à nouveau compter sur votre soutien.

Pour cette nouvelle édition, nous avons :
- {{improvement_1}}
- {{improvement_2}}
- {{improvement_3}}

Nous proposons de reconduire le partenariat dans des conditions similaires, avec la possibilité d''ajuster la formule selon vos nouveaux objectifs.

Seriez-vous disponible pour un échange afin de discuter de cette nouvelle opportunité de collaboration ?

Cordialement,
{{sender_name}}
{{sender_position}}
{{organization_name}}
{{sender_phone}}
{{sender_email}}',
    'renewal',
    true,
    ARRAY['contact_name', 'company_name', 'organization_name', 'last_event_name', 'new_event_name', 'event_date', 'improvement_1', 'improvement_2', 'improvement_3', 'sender_name', 'sender_position', 'sender_phone', 'sender_email']
);

-- Template 9: Demande de mise en relation (Request for referral)
INSERT INTO email_templates (
    organization_id,
    name,
    subject,
    body,
    category,
    is_global,
    variables
) VALUES (
    NULL,
    'Demande de Mise en Relation',
    'Demande de mise en relation',
    'Bonjour {{contact_name}},

J''espère que vous allez bien.

Je me permets de vous contacter car je recherche une personne en charge {{target_department}} chez {{target_company}}, dans le cadre de notre recherche de partenaires pour {{event_name}}.

Auriez-vous un contact qui pourrait être intéressé par notre projet, ou pourriez-vous me rediriger vers la bonne personne ?

Je vous remercie par avance pour votre aide.

Cordialement,
{{sender_name}}
{{sender_position}}
{{organization_name}}
{{sender_phone}}
{{sender_email}}',
    'referral',
    true,
    ARRAY['contact_name', 'target_department', 'target_company', 'event_name', 'sender_name', 'sender_position', 'organization_name', 'sender_phone', 'sender_email']
);

-- Template 10: Réponse positive rapide (Quick positive response)
INSERT INTO email_templates (
    organization_id,
    name,
    subject,
    body,
    category,
    is_global,
    variables
) VALUES (
    NULL,
    'Réponse Rapide Positive',
    'Re: {{subject}}',
    'Bonjour {{contact_name}},

Merci beaucoup pour votre retour positif !

{{custom_message}}

Je reviens vers vous très rapidement avec les informations complémentaires.

Excellente journée,

{{sender_name}}
{{sender_position}}
{{organization_name}}',
    'quick_response',
    true,
    ARRAY['contact_name', 'subject', 'custom_message', 'sender_name', 'sender_position', 'organization_name']
);

-- ============================================================================
-- CONFIGURATION DATA
-- ============================================================================

-- Note: Organization-specific data and user accounts will be created through
-- the application's onboarding process, not through seed data.

-- ============================================================================
-- SEED DATA COMPLETE
-- ============================================================================

-- Add comment to track seed version
COMMENT ON EXTENSION "uuid-ossp" IS 'SponsorFlow Seed Data v1.0.0 - Default email templates';
