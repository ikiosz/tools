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

    // Buscar total de downloads
    const downloadsResult = await queryPool("SELECT SUM(downloads) as count FROM files")
    const totalDownloads = downloadsResult[0]?.count || 0

    // Buscar total de visitas (últimos 30 dias)
    const visitsResult = await queryPool(
      "SELECT COUNT(*) as count FROM visits WHERE visit_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)",
    )
    const totalVisits = visitsResult[0]?.count || 0

    // Buscar visitas diárias (hoje)
    const dailyVisitsResult = await queryPool("SELECT COUNT(*) as count FROM visits WHERE DATE(visit_date) = CURDATE()")
    const dailyVisits = dailyVisitsResult[0]?.count || 0

    return NextResponse.json({
      totalUsers,
      totalFiles,
      totalSupporters,
      totalDownloads,
      totalVisits,
      dailyVisits,
    })
  } catch (error) {
    console.error("Erro ao buscar estatísticas:", error)
    return NextResponse.json({ error: "Erro ao buscar estatísticas" }, { status: 500 })
  }
}
