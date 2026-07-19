import { NextResponse } from "next/server"

// Código do convite público do Discord (discord.gg/UNKKhdqyHx)
const INVITE_CODE = process.env.DISCORD_INVITE_CODE || "UNKKhdqyHx"

// Cache no servidor por 5 minutos para não estourar o rate limit do Discord.
export const revalidate = 300

export async function GET() {
  try {
    const res = await fetch(
      `https://discord.com/api/v9/invites/${INVITE_CODE}?with_counts=true`,
      { next: { revalidate: 300 } }
    )

    if (!res.ok) {
      return NextResponse.json({ success: false, members: null, online: null }, { status: 200 })
    }

    const data = await res.json()

    return NextResponse.json({
      success: true,
      name: data?.guild?.name || "Help rAthena",
      members: data?.approximate_member_count ?? null,
      online: data?.approximate_presence_count ?? null,
    })
  } catch (error) {
    console.error("Erro ao buscar estatísticas do Discord:", error)
    return NextResponse.json({ success: false, members: null, online: null }, { status: 200 })
  }
}
