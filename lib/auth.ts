import NextAuth from "next-auth"
import type { NextAuthConfig } from "next-auth"
import Google from "next-auth/providers/google"
import Discord from "next-auth/providers/discord"
import Credentials from "next-auth/providers/credentials"
import { query, queryPool } from "@/lib/db"
import { verifyPassword, hashPassword, isHashed } from "@/lib/password"

export const authConfig: NextAuthConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Discord({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      authorization: { params: { scope: "identify email" } },
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) return null

          const users = (await queryPool(
            "SELECT * FROM users WHERE email = ?",
            [credentials.email]
          )) as any[]

          if (users.length === 0) return null

          const user = users[0]

          const passwordOk = await verifyPassword(credentials.password as string, user.password)
          if (!passwordOk) return null

          // Migração gradual: se a senha ainda estava em texto puro,
          // grava o hash agora que sabemos que ela está correta.
          if (!isHashed(user.password)) {
            try {
              const hashed = await hashPassword(credentials.password as string)
              await queryPool("UPDATE users SET password = ? WHERE id = ?", [hashed, user.id])
            } catch (e) {
              console.error("Falha ao migrar senha para hash:", e)
            }
          }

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
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/error",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "credentials") {
        if (!user.email) return false

        const existingUsers = (await queryPool(
          "SELECT * FROM users WHERE email = ?",
          [user.email]
        )) as any[]
        const now = new Date().toISOString().slice(0, 19).replace("T", " ")

        if (existingUsers.length === 0) {
          await queryPool(
            `INSERT INTO users (name, email, password, role, is_premium, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
            [
              user.name || "Usuário",
              user.email,
              `oauth-${account?.provider}-${Date.now()}`,
              "user",
              0,
              now,
            ]
          )
        }
      }
      return true
    },
    async jwt({ token, account, user, profile }) {
      // Só no login inicial (quando há `account`). Vale para TODOS os provedores
      // (Google, Discord e credenciais): carrega o usuário real do banco pelo email
      // e usa o id do banco — não o id do provedor.
      if (account) {
        const email =
          (profile?.email as string) || (user?.email as string) || (token.email as string)

        if (email) {
          const rows = (await queryPool(
            "SELECT id, name, email, role, is_premium FROM users WHERE email = ?",
            [email]
          )) as any[]

          if (rows.length > 0) {
            const dbUser = rows[0]
            token.id = dbUser.id
            token.name = dbUser.name
            token.email = dbUser.email
            token.role = dbUser.role
            token.is_premium = !!dbUser.is_premium
            token.isOAuth = account.provider !== "credentials"
          }
        }
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        ;(session.user as any).id = token.id || ""
        ;(session.user as any).name = token.name || ""
        ;(session.user as any).email = token.email || ""
        ;(session.user as any).isOAuth = token.isOAuth || false

        // Lê role e is_premium frescos do banco a cada sessão, para que virar
        // apoiador (ou admin) reflita na hora, sem o usuário precisar deslogar.
        // Vale para qualquer provedor de login.
        let role = (token.role as string) || "user"
        let isPremium = !!token.is_premium

        if (token.id) {
          try {
            const rows = (await queryPool(
              "SELECT role, is_premium FROM users WHERE id = ?",
              [token.id]
            )) as any[]
            if (rows.length > 0) {
              role = rows[0].role
              isPremium = !!rows[0].is_premium
            }
          } catch (e) {
            // Em caso de erro no banco, mantém os valores do token
          }
        }

        ;(session.user as any).role = role
        ;(session.user as any).is_premium = isPremium
      }
      return session
    },
  },
  secret: process.env.AUTH_SECRET,
}

// Create the NextAuth instance
export const { handlers, auth, signIn, signOut } = NextAuth(authConfig)

// Keep authOptions for backward compatibility
export const authOptions = authConfig

// Função para verificar autenticação em API routes
export async function verifyAuth(request: Request) {
  try {
    // Get session using the new auth() function
    const session = await auth()

    if (!session || !session.user) {
      return { success: false, error: "Não autenticado" }
    }

    return { success: true, user: session.user }
  } catch (error) {
    console.error("Erro na verificação de autenticação:", error)
    return { success: false, error: "Erro ao verificar autenticação" }
  }
}
