import { NextResponse } from "next/server"

export async function GET() {
  // Não expor valores reais das variáveis de ambiente, apenas se estão configuradas
  const envInfo = {
    baseUrl: process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.NEXTAUTH_URL || "http://localhost:3000",
    nodeEnv: process.env.NODE_ENV,
    discordClientIdConfigured: !!process.env.DISCORD_CLIENT_ID,
    googleClientIdConfigured: !!process.env.GOOGLE_CLIENT_ID,
    nextAuthUrlConfigured: !!process.env.NEXTAUTH_URL,
    vercelUrlConfigured: !!process.env.VERCEL_URL,
  }

  console.log("[Auth Debug] Environment info requested:", envInfo)

  return NextResponse.json(envInfo)
}