import NextAuth from "next-auth"
import DiscordProvider from "next-auth/providers/discord"
import GoogleProvider from "next-auth/providers/google"
import { queryPool } from "@/lib/db"

const requiredEnvVars = {
  DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID,
  DISCORD_CLIENT_SECRET: process.env.DISCORD_CLIENT_SECRET,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
}

const missingEnvVars = Object.entries(requiredEnvVars)
  .filter(([_, value]) => !value)
  .map(([key]) => key)

if (missingEnvVars.length > 0) {
  const message = `[Auth Warning] As seguintes variáveis de ambiente estão ausentes: ${missingEnvVars.join(", ")}`

  if (process.env.NODE_ENV === "development") {
    console.warn(message)
  } else {
    throw new Error(message)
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
          scope: "identify email",
        },
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 dias
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      try {
        console.log("[Auth Debug] SignIn Callback", {
          user,
          accountProvider: account?.provider,
        })

        if (!user.email) {
          console.error("[Auth Error] User email is missing")
          return false
        }

        // Verificar se o usuário já existe no banco de dados
        const existingUsers = (await queryPool("SELECT * FROM users WHERE email = ?", [user.email])) as any[]

        const now = new Date().toISOString().slice(0, 19).replace("T", " ") // Formato MySQL DATETIME

        if (existingUsers.length === 0) {
          // Usuário não existe, criar novo usuário
          console.log("[Auth Debug] Creating new user", user.email)

          // Usando apenas as colunas que existem na tabela users
          await queryPool(
            `INSERT INTO users 
            (name, email, password, role, is_premium, created_at) 
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
              user.name || "Usuário",
              user.email,
              // Senha temporária para usuários OAuth (não será usada para login)
              `oauth-${account?.provider}-${Date.now()}`,
              "user",
              0,
              now,
            ],
          )
        } else {
          // Usuário existe, atualizar informações
          console.log("[Auth Debug] User exists, no update needed", user.email)
          // Não atualizamos nada, pois não temos as colunas necessárias
        }

        return true
      } catch (error) {
        console.error("[Auth Error] Error in signIn callback:", error)
        return false
      }
    },
    async session({ token, session }) {
      try {
        if (token.sub && session.user) {
          session.user.id = token.sub
        }

        if (token.email && session.user) {
          // Buscar informações adicionais do usuário no banco de dados
          const users = (await queryPool("SELECT id, name, email, role, is_premium FROM users WHERE email = ?", [
            token.email,
          ])) as any[]

          if (users.length > 0) {
            const dbUser = users[0]
            session.user.name = dbUser.name || token.name
            session.user.email = dbUser.email
            session.user.role = dbUser.role
            session.user.isPremium = !!dbUser.is_premium
            session.user.id = dbUser.id.toString()
          }
        }

        if (session.user) {
          session.user.name = token.name ?? session.user.name
          session.user.email = token.email ?? session.user.email
          session.user.isOAuth = token.isOAuth as boolean
        }

        return session
      } catch (error) {
        console.error("[Auth Error] Error in session callback:", error)
        return session
      }
    },
    async jwt({ token, account, profile }) {
      try {
        console.log("[Auth Debug] JWT Callback", {
          tokenExists: !!token,
          accountExists: !!account,
        })

        // Persist the OAuth access_token and user info to the token
        if (account) {
          token.accessToken = account.access_token
          token.provider = account.provider
          token.isOAuth = true
        }

        return token
      } catch (error) {
        console.error("[Auth Error] Error in jwt callback:", error)
        return token
      }
    },
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/error",
  },
})

export { handler as GET, handler as POST }
