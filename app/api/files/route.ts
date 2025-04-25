import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const access = searchParams.get("access")

    let query = `
      SELECT 
        f.id, 
        f.name, 
        f.description, 
        f.access, 
        f.url, 
        f.image_url as imageUrl, 
        f.type, 
        DATE_FORMAT(f.upload_date, '%d/%m/%Y') as uploadDate, 
        COALESCE(f.downloads, 0) as downloads
      FROM files f
    `

    // Filtrar por acesso se especificado
    if (access && (access === "free" || access === "apoiador")) {
      query += ` WHERE f.access = '${access}'`
    }

    query += " ORDER BY f.upload_date DESC"

    const files = await queryPool(query)

    return NextResponse.json({
      success: true,
      files,
    })
  } catch (error) {
    console.error("Erro ao buscar arquivos:", error)
    return NextResponse.json({ success: false, message: "Erro ao buscar arquivos" }, { status: 500 })
  }
}
