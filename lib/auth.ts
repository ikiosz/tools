import { query } from "@/lib/db"
import type { NextRequest } from "next/server"

const secret = process.env.JWT_SECRET

export async function verifyToken(request: NextRequest): Promise<{ success: boolean; user?: any; message?: string }> {
  try {
    const authHeader = request.headers.get("authorization")

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { success: false, message: "Missing or invalid authorization header" }
    }

    const token = authHeader.split(" ")[1]

    if (!secret) {
      console.error("JWT_SECRET is not defined in .env.local")
      return { success: false, message: "JWT_SECRET not configured" }
    }

    const users = (await query("SELECT * FROM users WHERE id = ?", [token])) as any[]

    if (users.length === 0) {
      return { success: false, message: "Usuário não encontrado" }
    }

    const user = users[0]

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isPremium: user.is_premium === 1,
      },
    }
  } catch (error) {
    console.error("Token verification failed:", error)
    return { success: false, message: "Token verification failed" }
  }
}
