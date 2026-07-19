import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"

// Registrar uma nova visita
export async function POST() {
  try {
    await queryPool(
      "INSERT INTO visits (visit_date, ip_address) VALUES (NOW(), ?)",
      ["127.0.0.1"], // Em um ambiente real, usaríamos o IP real do visitante
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Erro ao registrar visita:", error)
    return NextResponse.json({ success: false, message: "Erro ao registrar visita" }, { status: 500 })
  }
}

// Obter estatísticas de visitas
export async function GET() {
  try {
    // Visitas diárias (últimos 7 dias)
    const dailyVisits = await queryPool(
      `SELECT 
        DATE(visit_date) as date,
        COUNT(*) as count
      FROM visits
      WHERE visit_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(visit_date)
      ORDER BY date ASC`,
    )

    // Visitas mensais (últimos 12 meses)
    const monthlyVisits = await queryPool(
      `SELECT 
        DATE_FORMAT(visit_date, '%Y-%m') as month,
        COUNT(*) as count
      FROM visits
      WHERE visit_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(visit_date, '%Y-%m')
      ORDER BY month ASC`,
    )

    return NextResponse.json({
      success: true,
      dailyVisits,
      monthlyVisits,
    })
  } catch (error) {
    console.error("Erro ao buscar estatísticas de visitas:", error)
    return NextResponse.json({ success: false, message: "Erro ao buscar estatísticas de visitas" }, { status: 500 })
  }
}