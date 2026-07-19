import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"
import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    // Obter o endereço IP do visitante (request.ip foi removido no Next 15)
    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "0.0.0.0"

    // Verificar se este IP já visitou nas últimas 24 horas
    const existingVisit = (await queryPool(
      `
      SELECT id FROM visits
      WHERE ip_address = ?
      AND visit_date >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
      LIMIT 1
      `,
      [ipAddress],
    )) as any[]

    // Se não houver visita deste IP nas últimas 24 horas, registrar uma nova
    if (!existingVisit || existingVisit.length === 0) {
      await queryPool(
        `
        INSERT INTO visits (visit_date, ip_address) 
        VALUES (NOW(), ?)
        `,
        [ipAddress],
      )
      return NextResponse.json({ success: true, message: "Nova visita registrada" })
    }

    // Se já visitou nas últimas 24 horas, retornar sem registrar nova visita
    return NextResponse.json({ success: true, message: "Visita já registrada nas últimas 24 horas" })
  } catch (error) {
    console.error("Erro ao registrar visita:", error)
    return NextResponse.json({ error: "Erro ao registrar visita" }, { status: 500 })
  }
}
