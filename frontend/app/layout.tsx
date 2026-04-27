// Copyright © 2026 Synapse Solutions. Google Solution Challenge. All Rights Reserved.

import type { Metadata } from 'next'
import './globals.css'
import ParticleBackground from '../components/ParticleBackground'

export const metadata: Metadata = {
  title: 'Synapse Virtual Anatomy | Google Solution Challenge 2026',
  description:
    'Gesture-driven AR dissection platform bridging the global medical education gap. Built for SDG 3 & SDG 4.',
  authors: [{ name: 'Synapse Solutions' }],
  keywords: ['AR', 'anatomy', 'medical education', 'hand tracking', 'MediaPipe', 'Google Solution Challenge'],
  openGraph: {
    title:       'Synapse Virtual Anatomy',
    description: 'Dissect. Learn. Heal the World.',
    type:        'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@300;400;600;700&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-synapse-black text-white antialiased overflow-x-hidden">
        <ParticleBackground />
        <div className="relative z-0">
          {children}
        </div>
      </body>
    </html>
  )
}
