import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { db } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { getLocationFromIP } from "@/lib/geo-location"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Verificar autenticação
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    // Verificar se o usuário está tentando acessar seu próprio histórico
    // ou se é um administrador
    if (session.user.id !== params.id && session.user.role !== "admin") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    // Buscar os dois últimos logins do usuário
    const result = await db.query(
      `SELECT 
        ip, 
        login_date, 
        location, 
        user_agent, 
        device_info 
      FROM user_login_history 
      WHERE user_id = ? 
      ORDER BY login_date DESC 
      LIMIT 2`,
      [params.id],
    )

    // Formatar os dados para o frontend
    const loginHistory = result.rows || []

    return NextResponse.json({ loginHistory }, { status: 200 })
  } catch (error) {
    console.error("Erro ao buscar histórico de login:", error)
    return NextResponse.json({ error: "Erro ao buscar histórico de login" }, { status: 500 })
  }
}

// Endpoint para registrar um novo login
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    // Verificar autenticação
    if (!session || (session.user.id !== params.id && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    // Obter dados do corpo da requisição
    const data = await request.json()
    const { ip, location: providedLocation, userAgent, deviceInfo } = data

    // Se a localização não foi fornecida, tentar obtê-la
    let location = providedLocation
    if (!location) {
      location = await getLocationFromIP(ip)
    }

    // Inserir novo registro de login
    await db.query(
      `INSERT INTO user_login_history 
        (user_id, ip, location, user_agent, device_info) 
      VALUES (?, ?, ?, ?, ?)`,
      [params.id, ip, location || "Localização desconhecida", userAgent, deviceInfo],
    )

    return NextResponse.json({ success: true }, { status: 201 })
  } catch (error) {
    console.error("Erro ao registrar login:", error)
    return NextResponse.json({ error: "Erro ao registrar login" }, { status: 500 })
  }
}
