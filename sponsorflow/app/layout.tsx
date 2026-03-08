import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";
import { OfflineIndicator } from "@/components/shared/offline-indicator";
import { ThemeProvider } from "@/components/providers/theme-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "SponsorFlow - Simplifiez votre recherche de sponsors",
    template: "%s | SponsorFlow",
  },
  description: "La plateforme tout-en-un pour gérer vos partenariats et sponsorings d'événements étudiants. Pipeline visuel, templates d'email, rappels automatiques et collaboration d'équipe.",
  keywords: ["sponsoring", "partenariats", "associations étudiantes", "sponsors", "CRM", "fundraising", "événements", "gestion sponsors", "recherche sponsors"],
  authors: [{ name: "SponsorFlow Team" }],
  creator: "SponsorFlow",
  publisher: "SponsorFlow",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://sponsorflow.com'),
  alternates: {
    canonical: '/',
    languages: {
      'fr-FR': '/fr',
      'en-US': '/en',
    },
  },
  openGraph: {
    title: "SponsorFlow - Simplifiez votre recherche de sponsors",
    description: "La plateforme tout-en-un pour gérer vos partenariats et sponsorings d'événements étudiants",
    url: 'https://sponsorflow.com',
    siteName: 'SponsorFlow',
    locale: 'fr_FR',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'SponsorFlow - Gestion de sponsors',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SponsorFlow - Simplifiez votre recherche de sponsors',
    description: 'La plateforme tout-en-un pour gérer vos partenariats et sponsorings',
    images: ['/twitter-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="SponsorFlow" />
      </head>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <main className="min-h-screen bg-background antialiased">
            {children}
          </main>
          <Toaster />
          <OfflineIndicator />
        </ThemeProvider>
      </body>
    </html>
  );
}
