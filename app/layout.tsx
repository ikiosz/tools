import { Footer } from '@/components/footer';
import { Navbar } from '@/components/navbar';
import { ThemeProvider } from '@/components/theme-provider';
import SessionAuthProvider from '@/contexts/auth';
import { AuthProvider } from '@/contexts/auth-context';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type React from 'react';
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
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="pt-BR" suppressHydrationWarning>
			<body className={`${inter.className} flex flex-col min-h-screen`}>
				<ThemeProvider
					attribute="class"
					defaultTheme="dark"
					enableSystem
				>
					<SessionAuthProvider>
						<AuthProvider>
							<Navbar />
							<main className="flex-grow">{children}</main>
						</AuthProvider>
					</SessionAuthProvider>
					<Footer />
				</ThemeProvider>
			</body>
		</html>
	);
}
