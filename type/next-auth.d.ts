import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  /**
   * Extending the built-in session types
   */
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      role?: string
      isPremium?: boolean
      isOAuth?: boolean
    } & DefaultSession["user"]
  }
}
