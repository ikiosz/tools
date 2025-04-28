import type { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import DiscordProvider from "next-auth/providers/discord"
import { queryPool } from "@/lib/db"

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      authorization: { params: { scope: "identify email" } },
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) return null

          // Esta é a sua lógica existente de autenticação
          const users = (await queryPool("SELECT * FROM users WHERE email = ?", [credentials.email])) as any[]

          if (users.length === 0) return null

          const user = users[0]

          // Comparação direta da senha (considere usar bcrypt no futuro)
          if (credentials.password !== user.password) return null

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            is_premium: !!user.is_premium,
          }
        } catch (error) {
          console.error("Authentication error:", error)
          return null
        }
      },
    }),
  ],
  pages: {
    signIn: "/auth/login",
    error: "/auth/error",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "credentials") {
        if (!user.email) return false

        const existingUsers = (await queryPool("SELECT * FROM users WHERE email = ?", [user.email])) as any[]
        const now = new Date().toISOString().slice(0, 19).replace("T", " ")

        if (existingUsers.length === 0) {
          await queryPool(
            `INSERT INTO users (name, email, password, role, is_premium, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
            [user.name || "Usuário", user.email, `oauth-${account?.provider}-${Date.now()}`, "user", 0, now],
          )
        }
      }

      return true
    },
    async jwt({ token, user, account, profile }) {
      // Para logins com Google
      if (account?.provider === "google") {
        token.id = profile?.sub // ID único do Google
        token.name = profile?.name || user.name
        token.email = profile?.email || user.email
        token.role = "user" // Defina um valor padrão
        token.is_premium = false
        token.isOAuth = true

        // Verifique se o usuário já existe no banco
        const existingUser = (await queryPool("SELECT * FROM users WHERE email = ?", [profile?.email])) as any[]

        if (existingUser.length > 0) {
          token.role = existingUser[0].role
          token.is_premium = !!existingUser[0].is_premium
        }
      }

      // Para credenciais normais (mantenha seu código existente)
      if (user && account?.provider === "credentials") {
        token.id = user.id
        token.name = user.name
        token.email = user.email
        token.role = user.role
        token.is_premium = user.is_premium
        token.isOAuth = false
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id || ""
        session.user.name = token.name || ""
        session.user.email = token.email || ""
        session.user.role = token.role || "user"
        session.user.is_premium = token.is_premium || false
        session.user.isOAuth = token.isOAuth || false
      }
      return session
    },
  },
  secret: process.env.AUTH_SECRET,
}
