'use client'

import Link from 'next/link'
import { SignupForm } from '@/components/auth/signup-form'
import { Suspense, useEffect, useState } from 'react'
import { Rocket, TrendingUp, Users, Star } from 'lucide-react'
import { CyberLoader } from '@/components/shared/cyber-loader'

function SignupContent() {
  const [mounted, setMounted] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    setMounted(true)
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 30,
        y: (e.clientY / window.innerHeight - 0.5) * 30
      })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  if (!mounted) return <CyberLoader size="lg" text="Preparing Registration" />

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-[hsl(223,47%,11%)]">
      {/* Animated background */}
      <div className="absolute inset-0 z-0">
        {/* Floating orbs */}
        <div
          className="absolute top-20 right-20 w-96 h-96 bg-pink-400/10 rounded-full blur-3xl animate-pulse"
          style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }}
        />
        <div
          className="absolute bottom-20 left-20 w-96 h-96 bg-lime-400/10 rounded-full blur-3xl animate-pulse"
          style={{
            transform: `translate(${-mousePos.x}px, ${-mousePos.y}px)`,
            animationDelay: '1s'
          }}
        />

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="h-full w-full"
            style={{
              backgroundImage: `
                linear-gradient(0deg, transparent 24%, hsl(330 85% 65% / 0.05) 25%, hsl(330 85% 65% / 0.05) 26%, transparent 27%, transparent 74%, hsl(330 85% 65% / 0.05) 75%, hsl(330 85% 65% / 0.05) 76%, transparent 77%, transparent),
                linear-gradient(90deg, transparent 24%, hsl(84 85% 67% / 0.05) 25%, hsl(84 85% 67% / 0.05) 26%, transparent 27%, transparent 74%, hsl(84 85% 67% / 0.05) 75%, hsl(84 85% 67% / 0.05) 76%, transparent 77%, transparent)
              `,
              backgroundSize: '100px 100px',
              animation: 'gridMove 20s linear infinite'
            }}
          />
        </div>
      </div>

      {/* Left side - Sign up form */}
      <div className="flex-1 flex items-center justify-center px-8 relative z-10">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden text-center">
            <div className="flex items-center justify-center gap-3 mb-8">
              <Rocket className="h-10 w-10 text-pink-400" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-400 to-lime-400 bg-clip-text text-transparent">
                SponsorFlow
              </h1>
            </div>
          </div>

          {/* Form container with glass effect */}
          <div className="relative">
            {/* Glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-pink-400 to-lime-400 rounded-2xl blur-xl opacity-20 animate-pulse" />

            <div className="relative bg-card/80 backdrop-blur-xl rounded-2xl p-8 border border-border/50">
              <div className="mb-8">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-pink-400 to-lime-400 bg-clip-text text-transparent">
                  Create Account
                </h2>
                <p className="text-muted-foreground mt-2">
                  Join thousands of successful partnerships
                </p>
              </div>

              <SignupForm />

              <div className="mt-8 text-center">
                <p className="text-muted-foreground">
                  Already have an account?{' '}
                  <Link
                    href="/login"
                    className="font-medium bg-gradient-to-r from-pink-400 to-lime-400 bg-clip-text text-transparent hover:underline transition-all"
                  >
                    Sign In
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-card/50 to-background/50 backdrop-blur-xl relative z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-400/5 via-transparent to-lime-400/5" />

        <div className="relative z-10 flex flex-col justify-center px-12 lg:px-20">
          <div className="space-y-8">
            {/* Logo and brand */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-pink-400 to-lime-400 blur-xl opacity-50 animate-pulse" />
                <Rocket className="h-12 w-12 text-pink-400 relative z-10" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-400 to-lime-400 bg-clip-text text-transparent">
                SponsorFlow
              </h1>
            </div>

            <div className="space-y-6">
              <h2 className="text-5xl font-bold leading-tight">
                <span className="block text-white">Start Your Journey</span>
                <span className="block bg-gradient-to-r from-pink-400 via-lime-400 to-cyan-400 bg-clip-text text-transparent animate-gradientShift bg-[length:200%_auto]">
                  to Success
                </span>
              </h2>

              <p className="text-lg text-muted-foreground leading-relaxed">
                Transform your sponsorship strategy with intelligent automation and data-driven insights.
              </p>
            </div>

            {/* Success metrics */}
            <div className="grid grid-cols-2 gap-6 pt-8">
              {[
                { value: '$120M+', label: 'Deals Closed', icon: TrendingUp, color: 'from-pink-400 to-red-400' },
                { value: '15,000+', label: 'Active Teams', icon: Users, color: 'from-lime-400 to-green-400' },
                { value: '98%', label: 'Success Rate', icon: Star, color: 'from-cyan-400 to-blue-400' },
                { value: '3.5x', label: 'ROI Average', icon: Rocket, color: 'from-purple-400 to-pink-400' }
              ].map((metric, index) => (
                <div
                  key={metric.label}
                  className="animate-slideInUp"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="relative group cursor-pointer">
                    <div className={`absolute -inset-1 bg-gradient-to-r ${metric.color} rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity`} />
                    <div className="relative bg-card/30 backdrop-blur-sm rounded-xl p-4 border border-border/30">
                      <metric.icon className="h-5 w-5 mb-2 text-muted-foreground" />
                      <div className={`text-2xl font-bold bg-gradient-to-r ${metric.color} bg-clip-text text-transparent`}>
                        {metric.value}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {metric.label}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Testimonial */}
            <div className="relative mt-8">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400/10 to-pink-400/10 rounded-xl blur" />
              <div className="relative bg-card/20 backdrop-blur-sm rounded-xl p-6 border border-border/20">
                <p className="text-sm italic text-muted-foreground mb-3">
                  "SponsorFlow revolutionized how we manage partnerships. The AI insights alone saved us 40% of our time."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-400 to-pink-400" />
                  <div>
                    <div className="text-sm font-semibold text-white">Sarah Chen</div>
                    <div className="text-xs text-muted-foreground">VP Marketing, TechCorp</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SignupPage() {
  return (
    <Suspense fallback={<CyberLoader size="lg" text="Loading Registration" />}>
      <SignupContent />
    </Suspense>
  )
}