import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"
import { createResetToken } from "@/lib/password-reset"
import { sendMail } from "@/lib/mailer"
import { RESET_TOKEN_TTL_MINUTES } from "@/lib/password-reset"

// Resposta genérica: NÃO revela se o e-mail existe (evita enumeração de contas).
const GENERIC_MESSAGE =
  "Se este e-mail estiver cadastrado, enviamos um link para redefinir a senha. Confira também a caixa de spam."

function resetEmailHtml(name: string, link: string) {
  return `
  <div style="font-family:Segoe UI,Roboto,Arial,sans-serif;max-width:520px;margin:0 auto;color:#1f2937">
    <h2 style="color:#111827">Recuperação de senha</h2>
    <p>Olá${name ? `, <strong>${name}</strong>` : ""}!</p>
    <p>Recebemos um pedido para redefinir a senha da sua conta no <strong>Tools Help rAthena</strong>.</p>
    <p style="margin:24px 0">
      <a href="${link}"
         style="background:#5865F2;color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;display:inline-block;font-weight:600">
        Redefinir minha senha
      </a>
    </p>
    <p style="font-size:13px;color:#6b7280">
      Este link expira em ${RESET_TOKEN_TTL_MINUTES} minutos. Se você não pediu isso, pode ignorar este e-mail —
      sua senha continua a mesma.
    </p>
    <p style="font-size:12px;color:#9ca3af;word-break:break-all">
      Se o botão não funcionar, copie e cole este endereço no navegador:<br>${link}
    </p>
  </div>`
}

export async function POST(request: Request) {
  const generic = () => NextResponse.json({ success: true, message: GENERIC_MESSAGE })

  try {
    const { email } = await request.json()

    if (!email || typeof email !== "string") return generic()

    const users = (await queryPool(
      "SELECT id, name, email FROM users WHERE email = ? LIMIT 1",
      [email.trim()]
    )) as any[]

    // Sempre responde igual, exista o usuário ou não.
    if (users.length === 0) return generic()

    const user = users[0]
    const token = await createResetToken(user.id)

    const base = (
      process.env.AUTH_URL ||
      process.env.NEXTAUTH_URL ||
      new URL(request.url).origin
    ).replace(/\/$/, "")
    const link = `${base}/auth/reset-password?token=${token}`

    try {
      await sendMail({
        to: user.email,
        subject: "Recuperação de senha — Tools Help rAthena",
        text: `Olá${user.name ? ` ${user.name}` : ""}!\n\nUse o link abaixo para redefinir sua senha (expira em ${RESET_TOKEN_TTL_MINUTES} minutos):\n${link}\n\nSe você não solicitou, ignore este e-mail.`,
        html: resetEmailHtml(user.name || "", link),
      })
    } catch (mailErr) {
      // Loga para diagnóstico, mas mantém resposta genérica ao usuário.
      console.error("Erro ao enviar e-mail de recuperação:", mailErr)
    }

    return generic()
  } catch (error) {
    console.error("Erro em forgot-password:", error)
    // Mantém genérico mesmo em erro, para não vazar informação.
    return generic()
  }
}
