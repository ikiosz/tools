import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"

export async function GET() {
  try {
    // Buscar total de usuários
    const usersResult = await queryPool("SELECT COUNT(*) as count FROM users")
    const totalUsers = usersResult[0]?.count || 0

    // Buscar total de apoiadores (usuários premium)
    const supportersResult = await queryPool("SELECT COUNT(*) as count FROM users WHERE is_premium = true")
    const totalSupporters = supportersResult[0]?.count || 0

    // Buscar total de arquivos
    const filesResult = await queryPool("SELECT COUNT(*) as count FROM files")
    const totalFiles = filesResult[0]?.count || 0

    // Buscar total de visitas
    const visitsResult = await queryPool("SELECT COUNT(*) as count FROM visits")
    const totalVisits = visitsResult[0]?.count || 0

    return NextResponse.json({
      totalUsers,
      totalFiles,
      totalSupporters,
      totalVisits,
    })
  } catch (error) {
    console.error("Erro ao buscar estatísticas:", error)
    return NextResponse.json({ error: "Erro ao buscar estatísticas" }, { status: 500 })
  }
}
