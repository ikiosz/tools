import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"
import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    // Obter o endereço IP do visitante
    const ipAddress =
      request.ip || request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for") || "0.0.0.0"

    // Registrar uma nova visita
    await queryPool(
      `
     INSERT INTO visits (visit_date, ip_address) 
     VALUES (NOW(), ?)
   `,
      [ipAddress],
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Erro ao registrar visita:", error)
    return NextResponse.json({ error: "Erro ao registrar visita" }, { status: 500 })
  }
}
