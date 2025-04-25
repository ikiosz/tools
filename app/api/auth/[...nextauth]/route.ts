import NextAuth from 'next-auth';
import DiscordProvider from 'next-auth/providers/discord';
import GoogleProvider from 'next-auth/providers/google';

const requiredEnvVars = {
	DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID,
	DISCORD_CLIENT_SECRET: process.env.DISCORD_CLIENT_SECRET,
	GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
	GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
};

const missingEnvVars = Object.entries(requiredEnvVars)
	.filter(([_, value]) => !value)
	.map(([key]) => key);

if (missingEnvVars.length > 0) {
	const message = `[Auth Warning] As seguintes variáveis de ambiente estão ausentes: ${missingEnvVars.join(
		', '
	)}`;

	if (process.env.NODE_ENV === 'development') {
		console.warn(message);
	} else {
		throw new Error(message);
	}
}

const handler = NextAuth({
	providers: [
		GoogleProvider({
			clientId: process.env.GOOGLE_CLIENT_ID as string,
			clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
		}),
		DiscordProvider({
			clientId: process.env.DISCORD_CLIENT_ID as string,
			clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
			authorization: {
				params: {
					scope: 'identify email',
				},
			},
		}),
	],
	session: {
		strategy: 'jwt',
		maxAge: 30 * 24 * 60 * 60, // 30 dias
	},
	callbacks: {
		async signIn({ user, account }) {
			// Allow OAuth without email verification

			if (account?.provider !== 'credentials') return true;

			if (typeof user.id !== 'string') {
				throw new Error('User ID is not defined or not a string');
			}

			//verificar se o usuário existe no banco de dados

			// Prevent sign in without email verification
			// if (!existingUser?.emailVerified) return false;

			return true;
		},
		async session({ token, session }) {
			if (token.sub && session.user) {
				session.user.id = token.sub;
			}

			if (session.user) {
				session.user.name = token.name ?? session.user.name;
				session.user.email = token.email ?? session.user.email;
				session.user.isOAuth = token.isOAuth as boolean;
			}

			return session;
		},
		async jwt({ token, account, profile }) {
			console.log('[Auth Debug] JWT Callback', {
				tokenExists: !!token,
				accountExists: !!account,
			});

			// Persist the OAuth access_token and user info to the token
			if (account) {
				token.accessToken = account.access_token;
				token.provider = account.provider;
			}

			return token;
		},
	},
	pages: {
		signIn: '/auth/login',
		error: '/auth/error',
	},
});

export { handler as GET, handler as POST };
