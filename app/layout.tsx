import React from "react"
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { ModalProvider } from '@/components/landing/modal-provider'
import { FacebookPixel } from '@/components/landing/facebook-pixel'
import { MaintenanceGate } from '@/components/landing/maintenance-gate'
import './globals.css'

// Toggle this to true to take the site into maintenance mode. Routes listed in
// maintenance-gate.tsx (e.g. /case-studies) stay publicly reachable.
const MAINTENANCE_MODE = true

// Fonts are self-hosted (app/fonts, subset to latin + latin-ext) so
// production builds never depend on fetching Google Fonts at build time.
const inter = localFont({
  src: './fonts/inter-var.woff2',
  weight: '400 600',
  variable: '--font-inter',
  display: 'swap',
  preload: true,
});

const oxanium = localFont({
  src: './fonts/oxanium-var.woff2',
  weight: '600 700',
  variable: '--font-oxanium',
  display: 'swap',
  preload: false, // headings only; not on the ad landing page's first paint
});

const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono-var.woff2',
  weight: '400 500',
  variable: '--font-jetbrains',
  display: 'swap',
  preload: false, // not critical path
});

const siteUrl = 'https://zjav.sk'
const siteName = 'ZJAV_'
const title = 'ZJAV_ — Prototyp webu ZADARMO do 24 hodín'
const description = 'Chcete viac zákazníkov? Zviditeľníme vaše podnikanie. Nezáväzný náhľad webu zadarmo, hotový web do 7 dní. Rýchle a spoľahlivé weby na mieru.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s | ${siteName}`,
  },
  description,
  keywords: [
    'tvorba webstránok',
    'tvorba webu Slovensko',
    'weby na mieru',
    'firemný web',
    'webstránka pre firmu',
    'tvorba e-shopu',
    'e-shop Shopware 6',
    'Next.js web',
    'web zadarmo',
    'náhľad webu zadarmo',
    'web do 7 dní',
    'lacná tvorba webstránok',
  ],
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  applicationName: siteName,
  category: 'technology',
  generator: 'v0.app',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'sk_SK',
    url: siteUrl,
    siteName,
    title,
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
    shortcut: '/favicon.png',
  },
  manifest: '/manifest.webmanifest',
}

export const viewport = {
  themeColor: '#06080D',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfessionalService',
      '@id': `${siteUrl}/#organization`,
      name: siteName,
      url: siteUrl,
      logo: `${siteUrl}/icon.svg`,
      image: `${siteUrl}/opengraph-image`,
      description,
      email: 'hello@zjav.sk',
      telephone: '+421918564238',
      areaServed: {
        '@type': 'Country',
        name: 'Slovensko',
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Suchá Hora 143',
        addressLocality: 'Suchá Hora',
        addressCountry: 'SK',
      },
      sameAs: [
        'https://www.instagram.com/zjav.sk',
        'https://www.facebook.com/profile.php?id=61590535290157',
        'https://github.com/kubbkoz',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: siteName,
      description,
      publisher: { '@id': `${siteUrl}/#organization` },
      inLanguage: 'sk-SK',
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="sk" className="bg-background">
      <head suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          suppressHydrationWarning
        />
      </head>
      <body className={`${inter.variable} ${oxanium.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        {MAINTENANCE_MODE ? (
          <MaintenanceGate>
            <ModalProvider>{children}</ModalProvider>
          </MaintenanceGate>
        ) : (
          <ModalProvider>{children}</ModalProvider>
        )}
        <Analytics />
        <SpeedInsights />
        <FacebookPixel />
      </body>
    </html>
  )
}
