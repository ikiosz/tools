// next.config.js

/** @type {import('next').NextConfig} */
const nextConfig = {
	// Suas configurações existentes
	eslint: {
		ignoreDuringBuilds: true,
	},
	typescript: {
		ignoreBuildErrors: true,
	},
	images: {
		unoptimized: true,
	},

	// Configuração i18n
	i18n: {
		locales: ['pt-BR', 'en'], // <- Defina os idiomas disponíveis
		defaultLocale: 'pt-BR', // <- Defina o idioma padrão
	},

	// Outras configurações do Next.js
	reactStrictMode: true,
};

export default nextConfig;
