import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"

// Função para obter todos os arquivos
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

    const files = await queryPool(sql, params)

    return NextResponse.json({ success: true, files })
  } catch (error) {
    console.error("Erro ao buscar arquivos:", error)
    return NextResponse.json({ success: false, message: "Erro ao buscar arquivos" }, { status: 500 })
  }
}

// Função para enviar um novo arquivo
export async function POST(request: Request) {
  try {
    const data = await request.json()
    const { name, description, access, fileUrl, imageUrl } = data

    if (!name || !description || !access || !fileUrl) {
      return NextResponse.json({ success: false, message: "Dados incompletos" }, { status: 400 })
    }

    // Determinar o tipo de arquivo com base na extensão
    const fileExtension = name.split(".").pop()?.toLowerCase() || ""
    const imageExtensions = ["jpg", "jpeg", "png", "gif", "webp", "svg"]
    const fileType = imageExtensions.includes(fileExtension) ? "image" : "file"

    // URL para a imagem de capa (padrão ou fornecida)
    const finalImageUrl = imageUrl || "/digital-document-icon.png"

    // Inserir o arquivo no banco de dados
    const result = await queryPool(
      `INSERT INTO files 
       (name, description, access, url, image_url, type, created_at, downloads) 
       VALUES (?, ?, ?, ?, ?, ?, NOW(), 0)`,
      [name, description, access, fileUrl, finalImageUrl, fileType],
    )

    // Obter o ID do arquivo inserido
    const fileId = result.insertId

    return NextResponse.json({
      success: true,
      message: "Arquivo enviado com sucesso",
      file: {
        id: fileId,
        name,
        description,
        access,
        url: fileUrl,
        image_url: finalImageUrl,
        type: fileType,
        created_at: new Date().toISOString(),
        downloads: 0,
      },
    })
  } catch (error) {
    console.error("Erro ao enviar arquivo:", error)
    return NextResponse.json({ success: false, message: "Erro ao enviar arquivo" }, { status: 500 })
  }
}
