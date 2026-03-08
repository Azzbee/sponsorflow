'use client'

import { Card } from '@/components/ui/card'
import { Play } from 'lucide-react'

export function DemoSection() {
  return (
    <section id="demo" className="py-16 sm:py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Découvrez SponsorFlow en action
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Voyez comment gérer vos partenariats devient simple et efficace
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <Card className="overflow-hidden shadow-2xl">
            {/* Demo video placeholder */}
            <div className="aspect-video bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/20 relative group cursor-pointer">
              {/* Play button overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                  <Play className="w-8 h-8 text-primary ml-1" fill="currentColor" />
                </div>
              </div>

              {/* Mockup of dashboard */}
              <div className="absolute inset-0 p-8 opacity-40">
                <div className="bg-white rounded-lg shadow-xl h-full p-6 space-y-4">
                  {/* Header mockup */}
                  <div className="flex items-center justify-between pb-4 border-b">
                    <div className="h-6 w-32 bg-gradient-to-r from-primary to-secondary rounded" />
                    <div className="flex gap-2">
                      <div className="h-8 w-8 rounded-full bg-muted" />
                      <div className="h-8 w-8 rounded-full bg-muted" />
                    </div>
                  </div>

                  {/* Kanban mockup */}
                  <div className="grid grid-cols-4 gap-3 flex-1">
                    {[1, 2, 3, 4].map((col) => (
                      <div key={col} className="space-y-2">
                        <div className="h-4 bg-muted rounded w-2/3" />
                        <div className="h-20 bg-muted/60 rounded" />
                        <div className="h-16 bg-muted/60 rounded" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Key features below video */}
          <div className="grid sm:grid-cols-3 gap-6 mt-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">2 min</div>
              <p className="text-sm text-muted-foreground">Pour comprendre</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">0 code</div>
              <p className="text-sm text-muted-foreground">100% visuel</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">+50%</div>
              <p className="text-sm text-muted-foreground">Taux de conversion</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
