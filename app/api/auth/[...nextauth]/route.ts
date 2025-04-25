import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import DiscordProvider from "next-auth/providers/discord"

console.log(
  `[Auth Debug] Discord Provider config: ID exists: ${!!process.env.DISCORD_CLIENT_ID}, Secret exists: ${!!process.env.DISCORD_CLIENT_SECRET}`,
)
console.log(
  `[Auth Debug] Google Provider config: ID exists: ${!!process.env.GOOGLE_CLIENT_ID}, Secret exists: ${!!process.env.GOOGLE_CLIENT_SECRET}`,
)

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
          scope: "identify email",
        },
      },
    }),
  ],
  debug: true, // Ativa logs detalhados do NextAuth
  logger: {
    error(code, metadata) {
      console.error(`[NextAuth] [Error] ${code}`, metadata)
    },
    warn(code) {
      console.warn(`[NextAuth] [Warning] ${code}`)
    },
    debug(code, metadata) {
      console.log(`[NextAuth] [Debug] ${code}`, metadata)
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 dias
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      console.log("[Auth Debug] JWT Callback", { tokenExists: !!token, accountExists: !!account })

      // Persist the OAuth access_token and user info to the token
      if (account) {
        token.accessToken = account.access_token
        token.provider = account.provider
      }
      return token
    },
    async session({ session, token }) {
      console.log("[Auth Debug] Session Callback", { sessionExists: !!session, tokenExists: !!token })

      // Send properties to the client
      if (session.user) {
        session.user.provider = token.provider as string
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/error",
  },
})

export { handler as GET, handler as POST }
