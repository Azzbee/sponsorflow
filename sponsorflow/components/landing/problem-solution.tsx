'use client'

import { Card, CardContent } from '@/components/ui/card'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

const problems = [
  {
    problem: "Vous perdez du temps avec des emails dispersés et des tableurs Excel désorganisés",
    solution: "Centralisez tous vos contacts et conversations au même endroit"
  },
  {
    problem: "Vous oubliez de relancer des sponsors potentiels et ratez des opportunités",
    solution: "Recevez des rappels automatiques pour ne jamais manquer un suivi"
  },
  {
    problem: "Votre équipe travaille en silos sans visibilité sur les actions de chacun",
    solution: "Collaborez en temps réel avec une vue partagée du pipeline"
  }
]

export function ProblemSolution() {
  return (
    <section className="py-16 sm:py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Vous en avez assez de perdre du temps ?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            SponsorFlow résout les défis quotidiens des associations étudiantes
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {problems.map((item, index) => (
            <Card key={index} className="relative overflow-hidden group hover:shadow-lg transition-shadow">
              <CardContent className="p-6 space-y-4">
                {/* Problem */}
                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.problem}
                    </p>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-dashed" />

                {/* Solution */}
                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-sm font-medium leading-relaxed">
                      {item.solution}
                    </p>
                  </div>
                </div>
              </CardContent>

              {/* Gradient accent on hover */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary to-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
