import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"
import { validateResetToken, markTokenUsed } from "@/lib/password-reset"
import { hashPassword } from "@/lib/password"

const REASON_MESSAGES: Record<string, string> = {
  invalid: "Link inválido. Solicite uma nova recuperação de senha.",
  used: "Este link já foi utilizado. Solicite uma nova recuperação de senha.",
  expired: "Este link expirou. Solicite uma nova recuperação de senha.",
}

// GET: valida o token para a página mostrar o estado certo (sem consumir).
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")
  if (!token) {
    return NextResponse.json({ valid: false, message: REASON_MESSAGES.invalid }, { status: 400 })
  }

  const res = await validateResetToken(token)
  if (!res.ok) {
    return NextResponse.json(
      { valid: false, message: REASON_MESSAGES[res.reason] },
      { status: 400 }
    )
  }
  return NextResponse.json({ valid: true })
}

// POST: troca a senha efetivamente.
export async function POST(request: Request) {
  try {
    const { token, password } = await request.json()

    if (!token || typeof token !== "string") {
      return NextResponse.json(
        { success: false, message: REASON_MESSAGES.invalid },
        { status: 400 }
      )
    }

    if (!password || String(password).length < 6) {
      return NextResponse.json(
        { success: false, message: "A senha deve ter pelo menos 6 caracteres." },
        { status: 400 }
      )
    }

    const res = await validateResetToken(token)
    if (!res.ok) {
      return NextResponse.json(
        { success: false, message: REASON_MESSAGES[res.reason] },
        { status: 400 }
      )
    }

    const hashed = await hashPassword(String(password))
    await queryPool("UPDATE users SET password = ? WHERE id = ?", [hashed, res.userId])
    await markTokenUsed(res.id)

    return NextResponse.json({
      success: true,
      message: "Senha redefinida com sucesso! Você já pode entrar com a nova senha.",
    })
  } catch (error) {
    console.error("Erro em reset-password:", error)
    return NextResponse.json(
      { success: false, message: "Erro interno do servidor." },
      { status: 500 }
    )
  }
}
