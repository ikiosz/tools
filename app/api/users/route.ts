import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"

export async function GET() {
  try {
    const users = await queryPool(
      "SELECT id, name, email, role, is_premium, created_at FROM users ORDER BY created_at DESC LIMIT 10",
    )

    return NextResponse.json({ users })
  } catch (error) {
    console.error("Erro ao buscar usuários:", error)
    return NextResponse.json({ error: "Erro ao buscar usuários" }, { status: 500 })
  }
}
