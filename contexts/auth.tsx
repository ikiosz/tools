'use client';
import { SessionProvider } from 'next-auth/react';
import type { ReactNode } from 'react';

// Componente AuthProvider
const SessionAuthProvider = ({ children }: { children: ReactNode }) => {
	return <SessionProvider>{children}</SessionProvider>;
};

export default SessionAuthProvider;
