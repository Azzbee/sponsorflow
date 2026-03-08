'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check, CreditCard } from 'lucide-react'
import Link from 'next/link'

const features = [
  "Contacts et opportunités illimités",
  "Pipeline visuel Kanban",
  "Templates d'email personnalisables",
  "Rappels et notifications automatiques",
  "Collaboration d'équipe complète",
  "Analytiques et rapports détaillés",
  "Export de données (CSV, Excel, PDF)",
  "Support prioritaire par email",
  "Mises à jour gratuites",
  "Garantie satisfait ou remboursé 30 jours"
]

export function PricingSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Tarif simple et transparent
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Un seul plan, toutes les fonctionnalités. Pas de surprises.
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <Card className="relative overflow-hidden border-2 border-primary/20 shadow-xl">
            {/* Popular badge */}
            <div className="absolute top-0 right-0">
              <div className="bg-gradient-to-br from-primary to-secondary text-white px-4 py-1 text-xs font-semibold">
                POPULAIRE
              </div>
            </div>

            <CardHeader className="text-center pb-8 pt-8">
              <CardTitle className="text-2xl mb-2">Plan Complet</CardTitle>
              <div className="space-y-2">
                <div className="flex items-baseline justify-center gap-2">
                  <span className="text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    15€
                  </span>
                  <span className="text-muted-foreground">/mois</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  par organisation
                </p>
              </div>

              <div className="flex justify-center gap-2 mt-4">
                <Badge variant="secondary" className="gap-1">
                  <CreditCard className="w-3 h-3" />
                  Sans carte bancaire
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-6 px-8">
              <div className="text-center">
                <p className="text-lg font-semibold mb-2">
                  14 jours d'essai gratuit
                </p>
                <p className="text-sm text-muted-foreground">
                  Testez toutes les fonctionnalités sans engagement
                </p>
              </div>

              <div className="border-t pt-6">
                <p className="font-semibold mb-4 text-center">
                  Tout ce dont vous avez besoin :
                </p>
                <ul className="space-y-3">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4 px-8 pb-8 pt-6">
              <Button asChild size="lg" className="w-full text-base">
                <Link href="/signup">
                  Commencer l'essai gratuit
                </Link>
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Aucune carte bancaire requise • Annulation à tout moment
              </p>
            </CardFooter>

            {/* Gradient decoration */}
            <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-3xl -z-10" />
          </Card>

          {/* Money back guarantee */}
          <div className="text-center mt-8 p-4 bg-muted/50 rounded-lg">
            <p className="text-sm font-medium">
              Garantie satisfait ou remboursé 30 jours
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Si vous n'êtes pas satisfait, nous vous remboursons intégralement
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
