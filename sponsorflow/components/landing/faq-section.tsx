'use client'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
  {
    question: "Comment fonctionne l'essai gratuit ?",
    answer: "L'essai gratuit dure 14 jours et vous donne accès à toutes les fonctionnalités de SponsorFlow sans limitation. Aucune carte bancaire n'est requise pour commencer. À la fin de la période d'essai, vous pouvez choisir de souscrire à l'abonnement mensuel ou simplement ne rien faire."
  },
  {
    question: "Puis-je importer mes contacts existants ?",
    answer: "Oui, absolument ! Vous pouvez importer vos contacts depuis un fichier CSV ou Excel en quelques clics. Vous pouvez également ajouter des contacts manuellement un par un si vous préférez. SponsorFlow supporte l'import de champs personnalisés pour s'adapter à votre organisation."
  },
  {
    question: "Combien d'utilisateurs peuvent accéder à SponsorFlow ?",
    answer: "Avec le plan à 15€/mois, tous les membres de votre association peuvent accéder à SponsorFlow. Il n'y a pas de limite au nombre d'utilisateurs. Vous pouvez gérer les permissions et les rôles pour chaque membre de l'équipe."
  },
  {
    question: "Les données sont-elles sécurisées ?",
    answer: "Oui, la sécurité de vos données est notre priorité absolue. Nous utilisons un chiffrement SSL/TLS pour toutes les communications, vos données sont hébergées en Europe (RGPD compliant), et nous effectuons des sauvegardes quotidiennes. Vous gardez la propriété complète de vos données."
  },
  {
    question: "Peut-on exporter nos données ?",
    answer: "Oui, vous pouvez exporter toutes vos données à tout moment en format CSV, Excel ou PDF. Vous gardez toujours le contrôle total de vos informations et vous n'êtes jamais bloqué dans la plateforme."
  },
  {
    question: "Que se passe-t-il si j'annule mon abonnement ?",
    answer: "Vous pouvez annuler votre abonnement à tout moment depuis votre espace client. Vous conserverez l'accès jusqu'à la fin de votre période de facturation. Avant de partir, vous pourrez exporter toutes vos données. Si vous changez d'avis, vous pourrez toujours réactiver votre compte."
  }
]

export function FAQSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Questions fréquentes
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Tout ce que vous devez savoir sur SponsorFlow
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border rounded-lg px-6 bg-card shadow-sm hover:shadow-md transition-shadow"
              >
                <AccordionTrigger className="text-left font-semibold hover:no-underline py-4">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="mt-12 text-center p-6 bg-muted/50 rounded-lg">
            <p className="font-semibold mb-2">
              Vous avez d'autres questions ?
            </p>
            <p className="text-sm text-muted-foreground">
              Contactez-nous à{' '}
              <a href="mailto:support@sponsorflow.fr" className="text-primary hover:underline">
                support@sponsorflow.fr
              </a>
              {' '}et nous vous répondrons dans les 24h
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
