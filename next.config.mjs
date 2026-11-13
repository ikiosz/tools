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

	// Obs.: a opção `i18n` do next.config só vale para o Pages Router e gerava
	// aviso no App Router. A tradução é feita no cliente via react-i18next.

	// Outras configurações do Next.js
	reactStrictMode: true,
};

export default nextConfig;
