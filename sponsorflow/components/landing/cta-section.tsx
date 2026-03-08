'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

export function CTASection() {
  const [email, setEmail] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle email capture - could redirect to signup with email pre-filled
    window.location.href = `/signup?email=${encodeURIComponent(email)}`
  }

  return (
    <section className="py-16 sm:py-20 bg-gradient-to-br from-primary via-secondary to-accent relative overflow-hidden">
      {/* Gradient decorations */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
              Prêt à transformer votre recherche de sponsors ?
            </h2>
            <p className="text-lg sm:text-xl text-white/90">
              Rejoignez les 50+ associations qui utilisent déjà SponsorFlow pour gérer leurs partenariats
            </p>
          </div>

          {/* Email capture form */}
          <form onSubmit={handleSubmit} className="max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 h-12 bg-white/95 backdrop-blur border-white/20 text-base"
              />
              <Button
                type="submit"
                size="lg"
                className="bg-white text-primary hover:bg-white/90 h-12 px-6 group whitespace-nowrap"
              >
                Commencer gratuitement
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </form>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-white/80 text-sm">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>14 jours d'essai gratuit</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Sans carte bancaire</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Annulation à tout moment</span>
            </div>
          </div>

          {/* Alternative CTA */}
          <div className="pt-4">
            <p className="text-white/80 text-sm mb-3">
              Vous préférez voir comment ça fonctionne d'abord ?
            </p>
            <Button asChild variant="outline" size="lg" className="bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20">
              <Link href="#demo">
                Regarder la démo
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
