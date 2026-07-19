// app/layout.tsx
import { Footer } from '@/components/footer';
import { Navbar } from '@/components/navbar';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import SessionAuthProvider from '@/contexts/auth';
import I18nProvider from '@/providers/i18n-provider';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script'; // ⬅️ importar
import type React from 'react';
import { ADSENSE_CLIENT } from '@/lib/adsense';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Tools Help rAthena',
  description: 'Tools to help rAthena server administrators',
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
        {/* AdSense verification */}
        <Script
          id="adsense-init"
          strategy="afterInteractive"
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${inter.className} flex flex-col min-h-screen`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <I18nProvider>
            <SessionAuthProvider>
              <Navbar />
              <main className="flex-grow">{children}</main>
            </SessionAuthProvider>
            <Footer />
            <Toaster />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
