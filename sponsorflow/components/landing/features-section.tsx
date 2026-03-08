'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Kanban,
  Mail,
  Bell,
  Users,
  BarChart3,
  Download,
  LucideIcon
} from 'lucide-react'

interface Feature {
  icon: LucideIcon
  title: string
  description: string
  gradient: string
}

const features: Feature[] = [
  {
    icon: Kanban,
    title: "Pipeline visuel",
    description: "Suivez vos opportunités à chaque étape avec un tableau Kanban intuitif",
    gradient: "from-blue-500 to-cyan-500"
  },
  {
    icon: Mail,
    title: "Templates d'email",
    description: "Gagnez du temps avec des modèles personnalisables pour chaque situation",
    gradient: "from-purple-500 to-pink-500"
  },
  {
    icon: Bell,
    title: "Rappels automatiques",
    description: "N'oubliez plus jamais de relancer un prospect avec des notifications intelligentes",
    gradient: "from-orange-500 to-red-500"
  },
  {
    icon: Users,
    title: "Collaboration d'équipe",
    description: "Travaillez ensemble efficacement avec des permissions et un accès partagé",
    gradient: "from-green-500 to-emerald-500"
  },
  {
    icon: BarChart3,
    title: "Analytiques détaillées",
    description: "Mesurez votre succès avec des statistiques complètes sur vos campagnes",
    gradient: "from-indigo-500 to-purple-500"
  },
  {
    icon: Download,
    title: "Export de données",
    description: "Gardez le contrôle total avec l'export en CSV, Excel ou PDF",
    gradient: "from-pink-500 to-rose-500"
  }
]

export function FeaturesSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Tous les outils dont vous avez besoin
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Une plateforme complète pour gérer vos partenariats de A à Z
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card key={index} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardHeader>
                  <div className="mb-4">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.gradient} p-2.5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-full h-full text-white" />
                    </div>
                  </div>
                  <CardTitle className="text-xl">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
