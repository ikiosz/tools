// app/layout.tsx
import { Footer } from '@/components/footer';
import { Navbar } from '@/components/navbar';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import SessionAuthProvider from '@/contexts/auth';
import I18nProvider from '@/providers/i18n-provider';
import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import type React from 'react';
import { ADSENSE_CLIENT } from '@/lib/adsense';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['600', '700', '800'],
  display: 'swap',
});

const SITE_URL = 'https://www.helprathenabrasil.com.br';
const SITE_DESCRIPTION =
  'Ferramentas, downloads e tutoriais para administradores de servidores rAthena (Ragnarok Online). Geradores de scripts, editores, tradutores e muito mais.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Tools Help rAthena — Ferramentas para servidores de Ragnarok',
    template: '%s | Tools Help rAthena',
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'rAthena',
    'Ragnarok Online',
    'servidor de Ragnarok',
    'ferramentas rAthena',
    'emulador Ragnarok',
    'scripts NPC',
    'private server Ragnarok',
    'Tools Help rAthena',
  ],
  applicationName: 'Tools Help rAthena',
  authors: [{ name: 'AlfheiM' }],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: SITE_URL,
    siteName: 'Tools Help rAthena',
    title: 'Tools Help rAthena — Ferramentas para servidores de Ragnarok',
    description: SITE_DESCRIPTION,
    images: [
      {
        url: '/logo-new.png',
        width: 512,
        height: 512,
        alt: 'Tools Help rAthena',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'Tools Help rAthena',
    description: SITE_DESCRIPTION,
    images: ['/logo-new.png'],
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* AdSense: tag <script> real no HTML para o robô de verificação encontrar */}
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${inter.variable} ${jakarta.variable} font-sans flex flex-col min-h-screen`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <I18nProvider>
            <SessionAuthProvider>
              <div className="app-backdrop" aria-hidden />
              <Navbar />
              <div className="flex flex-1 flex-col">{children}</div>
              <Footer />
            </SessionAuthProvider>
            <Toaster />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
