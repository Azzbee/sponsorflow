'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Upload, Kanban, TrendingUp } from 'lucide-react'

const steps = [
  {
    number: 1,
    icon: Upload,
    title: "Importez vos contacts",
    description: "Ajoutez vos sponsors potentiels manuellement ou importez depuis un CSV",
    color: "from-primary to-blue-600"
  },
  {
    number: 2,
    icon: Kanban,
    title: "Gérez votre pipeline",
    description: "Suivez chaque opportunité et organisez vos relances avec des rappels automatiques",
    color: "from-secondary to-purple-600"
  },
  {
    number: 3,
    icon: TrendingUp,
    title: "Concluez plus de partenariats",
    description: "Augmentez votre taux de conversion grâce à un suivi méthodique et des templates efficaces",
    color: "from-accent to-orange-600"
  }
]

export function HowItWorks() {
  return (
    <section className="py-16 sm:py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Comment ça marche ?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Trois étapes simples pour transformer votre recherche de sponsors
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connection lines for desktop */}
            <div className="hidden md:block absolute top-16 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-secondary to-accent opacity-20" />

            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <div key={index} className="relative">
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    <CardContent className="p-6 space-y-4">
                      {/* Number badge */}
                      <div className="relative">
                        <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${step.color} p-0.5 mx-auto`}>
                          <div className="w-full h-full rounded-full bg-card flex items-center justify-center">
                            <span className={`text-2xl font-bold bg-gradient-to-br ${step.color} bg-clip-text text-transparent`}>
                              {step.number}
                            </span>
                          </div>
                        </div>

                        {/* Icon */}
                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${step.color} p-2 shadow-lg`}>
                            <Icon className="w-full h-full text-white" />
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="text-center pt-4 space-y-2">
                        <h3 className="text-xl font-semibold">
                          {step.title}
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Arrow for mobile */}
                  {index < steps.length - 1 && (
                    <div className="md:hidden flex justify-center my-4">
                      <div className="w-0.5 h-8 bg-gradient-to-b from-primary to-secondary opacity-30" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
