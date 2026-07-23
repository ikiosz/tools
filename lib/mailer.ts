import nodemailer, { type Transporter } from "nodemailer"

// Transporter SMTP reutilizado (evita reconectar a cada envio).
let transporter: Transporter | null = null

export function getTransporter(): Transporter {
  if (transporter) return transporter

  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT) || 465
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASSWORD

  if (!host || !user || !pass) {
    throw new Error(
      "SMTP não configurado. Defina SMTP_HOST, SMTP_USER e SMTP_PASSWORD nas variáveis de ambiente."
    )
  }

  // secure=true para porta 465 (SSL implícito); STARTTLS nas demais (ex.: 587).
  const secure =
    process.env.SMTP_SECURE != null ? process.env.SMTP_SECURE === "true" : port === 465

  transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  })

  return transporter
}

export interface SendMailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export async function sendMail(opts: SendMailOptions) {
  const from = process.env.MAIL_FROM || `Tools Help rAthena <${process.env.SMTP_USER}>`
  return getTransporter().sendMail({ from, ...opts })
}

// Verifica a conexão/credenciais SMTP (útil para diagnóstico).
export async function verifySmtp() {
  return getTransporter().verify()
}
