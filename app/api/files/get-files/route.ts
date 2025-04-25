import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const access = searchParams.get("access")
    const type = searchParams.get("type")
    const search = searchParams.get("search")

    // Construir a consulta SQL com base nos parâmetros
    let sql = "SELECT * FROM files WHERE 1=1"
    const params: any[] = []

    if (access) {
      sql += " AND access = ?"
      params.push(access)
    }

    if (type) {
      sql += " AND type = ?"
      params.push(type)
    }

    if (search) {
      sql += " AND (name LIKE ? OR description LIKE ?)"
      params.push(`%${search}%`, `%${search}%`)
    }

    sql += " ORDER BY created_at DESC"

    const files = await query(sql, params)

    return NextResponse.json({ success: true, files })
  } catch (error) {
    console.error("Erro ao buscar arquivos:", error)
    return NextResponse.json({ success: false, message: "Erro ao buscar arquivos" }, { status: 500 })
  }
}
