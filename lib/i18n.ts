import en from '@/locales/en/en.json';
import es from '@/locales/es/es.json';
import ptBR from '@/locales/pt-BR/pt-BR.json';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n.use(initReactI18next).init({
	resources: {
		'pt-BR': {
			translation: ptBR,
		},
		en: {
			translation: en,
		},
		es: {
			translation: es,
		},
	},
	lng: 'pt-BR', // idioma inicial
	fallbackLng: 'pt-BR', // fallback caso o idioma não tenha tradução
	interpolation: {
		escapeValue: false, // o React já faz a proteção
	},
});

export default i18n;
