import { useCallback } from 'react';

export const useSocialLogin = () => {
	const handleGoogleLogin = useCallback(() => {
		const callbackUrl = window.location.origin + '/';
		const googleLoginUrl = `http://localhost:3050/auth/google/login?callbackUrl=${encodeURIComponent(
			callbackUrl
		)}`;
		window.location.href = googleLoginUrl; // 🔄 Redireciona o usuário para o login do Google
	}, []);

	return { handleGoogleLogin };
};
