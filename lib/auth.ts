import type { NextAuthOptions } from "next-auth"
import { getServerSession } from "next-auth/next"
import GoogleProvider from "next-auth/providers/google"
import DiscordProvider from "next-auth/providers/discord"
import { query } from "@/lib/db"

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, account, user }) {
      if (account && user) {
        // Buscar informações adicionais do usuário no banco de dados
        const dbUser = (await query("SELECT id, role, is_premium FROM users WHERE email = ?", [user.email])) as any[]

        if (dbUser.length > 0) {
          token.id = user.id
          token.role = dbUser[0].role
          token.is_premium = dbUser[0].is_premium === 1
          token.isOAuth = account.provider !== "credentials"
        }
      }
      return token
    },
    async session({ session, token }: { session: any; token: any }) {
      session.user.id = token.id
      session.user.role = token.role
      session.user.is_premium = token.is_premium
      session.user.isOAuth = token.isOAuth
      return session
    },
  },
  events: {
    async signIn({ user, account, isNewUser }) {
      try {
        // Se o usuário estiver fazendo login com um provedor OAuth (Google, Discord),
        // verificar se o usuário já existe no banco de dados.
        if (account?.provider !== "credentials") {
          const existingUsers = (await query("SELECT * FROM users WHERE email = ?", [user.email])) as any[]

          if (existingUsers.length === 0) {
            // Se o usuário não existir, criar um novo usuário
            await query(
              "INSERT INTO users (name, email, password, role, is_premium, created_at, isOAuth) VALUES (?, ?, ?, ?, ?, ?, ?)",
              [user.name, user.email, "", "user", 0, new Date(), 1],
            )
          }
        }
      } catch (error) {
        console.error("Erro ao criar usuário OAuth:", error)
      }
    },
  },
  pages: {
    signIn: "/auth/login",
  },
}

// Função para verificar autenticação em API routes
export async function verifyAuth(request: Request) {
  try {
    // Criar uma sessão a partir do cookie na requisição
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return { success: false, error: "Não autenticado" }
    }

    return { success: true, user: session.user }
  } catch (error) {
    console.error("Erro na verificação de autenticação:", error)
    return { success: false, error: "Erro ao verificar autenticação" }
  }
}
