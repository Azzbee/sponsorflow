/**
 * Root Layout
 *
 * Main application layout with providers and global styles.
 */

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Providers } from './providers'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'SponsorFlow - Comprehensive Sponsorship Management Platform',
    template: '%s | SponsorFlow',
  },
  description:
    'Streamline your sponsorship management with SponsorFlow. Track deals, manage contacts, and grow your partnerships.',
  keywords: ['sponsorship', 'CRM', 'deals', 'partnerships', 'management'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
