# Landing Page Components

This directory contains all the reusable components for the SponsorFlow landing page.

## Components Overview

### Navbar
- **File**: `navbar.tsx`
- **Description**: Fixed navigation header with scroll behavior
- **Features**:
  - Transparent when at top, solid when scrolled
  - Mobile-responsive with hamburger menu
  - Smooth scroll navigation to sections
  - Login and signup CTAs

### HeroSection
- **File**: `hero-section.tsx`
- **Description**: Main hero section with headline, CTAs, and visual placeholder
- **Features**:
  - Gradient text effects
  - Dual CTAs (primary: "Commencer gratuitement", secondary: "Voir une démo")
  - Social proof (50+ student associations)
  - School logo placeholders
  - Animated gradient decorations

### ProblemSolution
- **File**: `problem-solution.tsx`
- **Description**: Showcases 3 key problems and how SponsorFlow solves them
- **Features**:
  - Problem/solution card layout
  - Visual icons for problems (AlertCircle) and solutions (CheckCircle)
  - Hover effects with gradient accents

### FeaturesSection
- **File**: `features-section.tsx`
- **Description**: Displays 6 core features with icons
- **Features**:
  - Pipeline visuel
  - Templates d'email
  - Rappels automatiques
  - Collaboration d'équipe
  - Analytiques
  - Export de données
- **Design**: Gradient icon backgrounds, hover animations

### HowItWorks
- **File**: `how-it-works.tsx`
- **Description**: 3-step process explanation
- **Steps**:
  1. Importez vos contacts
  2. Gérez votre pipeline
  3. Concluez plus de partenariats
- **Design**: Numbered badges, connecting lines on desktop

### PricingSection
- **File**: `pricing-section.tsx`
- **Description**: Single plan pricing card
- **Features**:
  - 15€/mois pricing
  - 14-day free trial
  - 10 included features list
  - "Sans carte bancaire" badge
  - Money-back guarantee

### TestimonialsSection
- **File**: `testimonials-section.tsx`
- **Description**: 3 testimonial cards with school logo grid
- **Features**:
  - Testimonials from BDE ESSEC, HEC, ESCP
  - Avatar gradients
  - School name badges (HEC Paris, ESSEC, ESCP, etc.)

### FAQSection
- **File**: `faq-section.tsx`
- **Description**: Accordion-style FAQ with 6 questions
- **Questions covered**:
  - Free trial details
  - Contact import
  - User access limits
  - Data security
  - Data export
  - Cancellation policy

### CTASection
- **File**: `cta-section.tsx`
- **Description**: Final conversion section with email capture
- **Features**:
  - Email input form
  - Gradient background
  - Trust indicators (14-day trial, no credit card, cancel anytime)
  - Alternative demo CTA

### Footer
- **File**: `footer.tsx`
- **Description**: Comprehensive footer with links and social media
- **Sections**:
  - Brand and social links (Twitter, LinkedIn, GitHub, Email)
  - Product links
  - Company links
  - Resources links
  - Legal links
  - Copyright and legal quick links

## Design System

### Colors
- **Primary**: Blue (#3b82f6 - hsl(221.2 83.2% 53.3%))
- **Secondary**: Purple (#a855f7 - hsl(262.1 83.3% 57.8%))
- **Accent**: Orange (#fb923c - hsl(24.6 95% 53.1%))

### Typography
- **Font**: Inter (from Google Fonts)
- **Headings**: Bold, tight tracking
- **Body**: Regular, relaxed leading

### Spacing
- **Section padding**: py-16 sm:py-20
- **Container**: max-w-6xl mx-auto
- **Gaps**: gap-6 lg:gap-8

### Effects
- **Gradients**: from-primary to-secondary for brand elements
- **Blur decorations**: Gradient blur orbs for visual interest
- **Hover states**: Scale, translate, shadow transitions
- **Smooth scroll**: Enabled globally

## Usage

```tsx
import { HeroSection, FeaturesSection } from '@/components/landing'

export default function LandingPage() {
  return (
    <div>
      <HeroSection />
      <FeaturesSection />
    </div>
  )
}
```

## Mobile Responsiveness

All components are mobile-first and use responsive breakpoints:
- **sm**: 640px
- **md**: 768px
- **lg**: 1024px

## Accessibility

- Semantic HTML
- ARIA labels on interactive elements
- Keyboard navigation support
- Focus states
- Color contrast compliance

## Performance

- No heavy images (gradients and CSS only)
- Client components only where needed
- Lazy loading ready
- Minimal JavaScript bundle
