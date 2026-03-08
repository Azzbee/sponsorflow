'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  ArrowRight,
  Sparkles,
  Zap,
  TrendingUp,
  Globe,
  Award,
  Rocket,
  ChevronDown
} from 'lucide-react'
import Link from 'next/link'

export function HeroSection() {
  const [mounted, setMounted] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    setMounted(true)
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20
      })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  if (!mounted) return null

  return (
    <section className="relative min-h-screen overflow-hidden flex items-center">
      {/* Dynamic background orbs */}
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute top-20 left-20 w-96 h-96 bg-cyan-400/20 rounded-full blur-3xl animate-pulse"
          style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }}
        />
        <div
          className="absolute bottom-20 right-20 w-96 h-96 bg-pink-400/20 rounded-full blur-3xl animate-pulse"
          style={{
            transform: `translate(${-mousePos.x}px, ${-mousePos.y}px)`,
            animationDelay: '1s'
          }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-lime-400/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        />
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 -z-5 opacity-20">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-primary/30" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-8">
            {/* Animated badge */}
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500/10 to-pink-500/10 border border-primary/20 backdrop-blur-sm animate-slideInUp">
              <Zap className="h-4 w-4 text-cyan-400 animate-pulse" />
              <span className="text-sm font-medium bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">
                AI-Powered Sponsorship Platform
              </span>
              <Sparkles className="h-4 w-4 text-pink-400 animate-pulse" />
            </div>

            {/* Main heading with gradient animation */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold leading-tight">
              <span className="block mb-2">Transform</span>
              <span className="block relative">
                <span className="bg-gradient-to-r from-cyan-400 via-pink-400 to-lime-400 bg-clip-text text-transparent animate-gradientShift bg-[length:200%_auto]">
                  Partnerships
                </span>
                <div className="absolute -inset-2 bg-gradient-to-r from-cyan-400/20 via-pink-400/20 to-lime-400/20 blur-xl -z-10 animate-pulse" />
              </span>
              <span className="block mt-2">Into Revenue</span>
            </h1>

            {/* Description */}
            <p className="max-w-2xl mx-auto text-lg sm:text-xl text-muted-foreground leading-relaxed">
              The next-generation platform that revolutionizes sponsorship management with
              <span className="text-primary font-semibold"> AI insights</span>,
              <span className="text-secondary font-semibold"> smart automation</span>, and
              <span className="text-accent font-semibold"> predictive analytics</span>.
            </p>

            {/* CTA Buttons with hover effects */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/register">
                <Button
                  size="lg"
                  className="group relative px-8 py-6 text-lg font-semibold overflow-hidden"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-pink-500 transition-transform group-hover:scale-105" />
                  <span className="relative flex items-center text-white">
                    <Rocket className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
                    Start Free Trial
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                className="px-8 py-6 text-lg border-2 border-primary/30 hover:border-primary bg-background/50 backdrop-blur-sm hover:bg-primary/10 transition-all group"
              >
                <Globe className="mr-2 h-5 w-5 group-hover:rotate-180 transition-transform duration-700" />
                Explore Demo
              </Button>
            </div>

            {/* Stats with floating animation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 max-w-3xl mx-auto">
              {[
                {
                  value: '$120M+',
                  label: 'Deals Closed',
                  icon: TrendingUp,
                  gradient: 'from-cyan-400 to-blue-400'
                },
                {
                  value: '15,000+',
                  label: 'Active Teams',
                  icon: Award,
                  gradient: 'from-pink-400 to-purple-400'
                },
                {
                  value: '3.5x',
                  label: 'ROI Average',
                  icon: Zap,
                  gradient: 'from-lime-400 to-green-400'
                },
              ].map((stat, index) => (
                <div
                  key={stat.label}
                  className="group relative animate-slideInUp"
                  style={{
                    animationDelay: `${index * 0.1}s`,
                    animation: 'slideInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards, cardFloat 6s ease-in-out infinite',
                    animationDelay: `${index * 0.1}s, ${index * 2}s`
                  }}
                >
                  <div className="relative p-6 rounded-2xl border border-border/50 bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-all duration-300 hover:scale-105">
                    {/* Gradient background on hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity`} />

                    {/* Icon */}
                    <div className={`inline-flex p-2 rounded-lg bg-gradient-to-br ${stat.gradient} mb-3`}>
                      <stat.icon className="h-5 w-5 text-white" />
                    </div>

                    {/* Value with gradient text */}
                    <div className={`text-3xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                      {stat.value}
                    </div>

                    {/* Label */}
                    <div className="text-sm text-muted-foreground mt-1">
                      {stat.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Trust badges */}
            <div className="pt-12 space-y-4">
              <p className="text-sm text-muted-foreground uppercase tracking-widest font-medium">
                Trusted by industry leaders
              </p>
              <div className="flex flex-wrap justify-center gap-8 items-center opacity-60">
                {['TechCorp', 'InnovateCo', 'FutureBrand', 'NextGen', 'AlphaVentures'].map((company, index) => (
                  <div
                    key={company}
                    className="text-lg font-semibold text-muted-foreground hover:text-primary transition-colors cursor-pointer animate-slideInUp"
                    style={{ animationDelay: `${(index + 3) * 0.1}s` }}
                  >
                    {company}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <span className="text-xs uppercase tracking-widest">Scroll to explore</span>
            <ChevronDown className="h-5 w-5 animate-bounce" />
          </div>
        </div>
      </div>
    </section>
  )
}