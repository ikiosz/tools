'use client';
import '@/lib/i18n'; // Certifique-se de que o alias "@" está correto no tsconfig.json
import i18next from 'i18next';
import { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';

interface I18nProviderProps {
	children: ReactNode;
}

export default function I18nProvider({ children }: I18nProviderProps) {
	return <I18nextProvider i18n={i18next}>{children}</I18nextProvider>;
}
