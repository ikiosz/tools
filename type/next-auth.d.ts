import type { DefaultSession, DefaultUser } from 'next-auth';

declare module 'next-auth' {
	interface Session {
		user: {
			id: string;
			role?: string;
			is_premium?: boolean;
			isOAuth?: boolean;
		} & DefaultSession['user'];
	}

	interface User extends DefaultUser {
		id: string;
		role?: string;
		is_premium?: boolean;
		isOAuth?: boolean;
	}
}

declare module 'next-auth/jwt' {
	interface JWT {
		id?: string;
		role?: string;
		is_premium?: boolean;
		isOAuth?: boolean;
	}
}
