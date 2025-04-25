import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json()

    // Verificar se o email já está em uso
    const existingUsers = (await query("SELECT * FROM users WHERE email = ?", [email])) as any[]

    if (existingUsers.length > 0) {
      return NextResponse.json({ success: false, message: "Este email já está em uso" }, { status: 400 })
    }

    // Inserir novo usuário sem hash de senha
    const result = (await query(
      "INSERT INTO users (name, email, password, role, is_premium, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      [name, email, password, "user", 0, new Date()],
    )) as any

    // Retornar dados do usuário sem token JWT
    return NextResponse.json({
      success: true,
      user: {
        id: result.insertId,
        email,
        name,
        role: "user",
        isPremium: false,
      },
    })
  } catch (error) {
    console.error("Erro no registro:", error)
    return NextResponse.json({ success: false, message: "Erro interno do servidor" }, { status: 500 })
  }
}
