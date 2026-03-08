import { getCurrentUser } from '@/lib/auth/utils'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/landing/navbar'
import { HeroSection } from '@/components/landing/hero-section'
import { ProblemSolution } from '@/components/landing/problem-solution'
import { FeaturesSection } from '@/components/landing/features-section'
import { HowItWorks } from '@/components/landing/how-it-works'
import { DemoSection } from '@/components/landing/demo-section'
import { PricingSection } from '@/components/landing/pricing-section'
import { TestimonialsSection } from '@/components/landing/testimonials-section'
import { FAQSection } from '@/components/landing/faq-section'
import { CTASection } from '@/components/landing/cta-section'
import { Footer } from '@/components/landing/footer'

export default async function HomePage() {
  const user = await getCurrentUser()

  // If user is logged in, redirect to dashboard
  if (user) {
    redirect('/dashboard')
  }

  // Otherwise, show the landing page
  return (
    <div className="min-h-screen">
      <Navbar />

      <main>
        <HeroSection />

        <ProblemSolution />

        <div id="features">
          <FeaturesSection />
        </div>

        <div id="how-it-works">
          <HowItWorks />
        </div>

        <DemoSection />

        <TestimonialsSection />

        <div id="pricing">
          <PricingSection />
        </div>

        <div id="faq">
          <FAQSection />
        </div>

        <CTASection />
      </main>

      <Footer />
    </div>
  )
}
