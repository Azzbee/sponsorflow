'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Quote } from 'lucide-react'

const testimonials = [
  {
    quote: "SponsorFlow a transformé notre façon de chercher des sponsors. On a doublé notre nombre de partenariats en 3 mois !",
    author: "Marie Dupont",
    role: "Présidente",
    organization: "BDE ESSEC",
    avatar: "M"
  },
  {
    quote: "Enfin une solution pensée pour les associations étudiantes. Simple, efficace et abordable.",
    author: "Thomas Martin",
    role: "Responsable Partenariats",
    organization: "Junior Entreprise HEC",
    avatar: "T"
  },
  {
    quote: "Les rappels automatiques nous ont permis de ne plus jamais rater une relance. C'est un game-changer !",
    author: "Sarah Lemoine",
    role: "VP Sponsoring",
    organization: "Bureau des Arts ESCP",
    avatar: "S"
  }
]

const gradients = [
  "from-blue-500 to-cyan-500",
  "from-purple-500 to-pink-500",
  "from-orange-500 to-red-500"
]

export function TestimonialsSection() {
  return (
    <section className="py-16 sm:py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Ils nous font confiance
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Découvrez ce que disent les associations qui utilisent SponsorFlow
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="relative hover:shadow-lg transition-shadow">
              <CardContent className="p-6 space-y-4">
                {/* Quote icon */}
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${gradients[index]} p-2 shadow-lg`}>
                  <Quote className="w-full h-full text-white" />
                </div>

                {/* Quote text */}
                <blockquote className="text-sm leading-relaxed">
                  "{testimonial.quote}"
                </blockquote>

                {/* Author info */}
                <div className="flex items-center gap-3 pt-2 border-t">
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradients[index]} flex items-center justify-center text-white font-bold shadow-md`}>
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">
                      {testimonial.author}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {testimonial.role}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium">
                      {testimonial.organization}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional social proof */}
        <div className="text-center mt-12">
          <p className="text-sm font-medium text-muted-foreground mb-6">
            Utilisé par des associations de ces établissements et bien d'autres :
          </p>
          <div className="flex flex-wrap gap-4 justify-center items-center opacity-60">
            {["HEC Paris", "ESSEC", "ESCP", "Polytechnique", "Centrale", "Sciences Po", "EDHEC", "EM Lyon"].map((school, idx) => (
              <div key={idx} className="px-4 py-2 bg-muted rounded-md text-xs font-medium">
                {school}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
