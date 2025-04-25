import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    // Buscar usuário pelo email
    const users = (await query("SELECT * FROM users WHERE email = ?", [email])) as any[]

    if (users.length === 0) {
      return NextResponse.json({ success: false, message: "Email ou senha incorretos" }, { status: 401 })
    }

    const user = users[0]

    // Verificar senha sem criptografia
    if (password !== user.password) {
      return NextResponse.json({ success: false, message: "Email ou senha incorretos" }, { status: 401 })
    }

    // Retornar dados do usuário sem token JWT
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role || "user",
        isPremium: user.is_premium === 1, // Ajustado para is_premium conforme schema
      },
    })
  } catch (error) {
    console.error("Erro no login:", error)
    return NextResponse.json({ success: false, message: "Erro interno do servidor" }, { status: 500 })
  }
}
