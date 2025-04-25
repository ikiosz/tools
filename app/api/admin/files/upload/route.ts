import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"
import { v4 as uuidv4 } from "uuid"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()

    const file = formData.get("file") as File
    const description = formData.get("description") as string
    const access = formData.get("access") as string
    const image = formData.get("image") as File | null

    if (!file || !description || !access) {
      return NextResponse.json({ success: false, message: "Dados incompletos" }, { status: 400 })
    }

    // Em um ambiente real, faríamos upload para um serviço como S3 ou similar
    // Para este exemplo, vamos simular o armazenamento e gerar URLs fictícias

    const fileId = uuidv4()
    const fileName = file.name
    const fileType = file.type.includes("image") ? "image" : "file"

    // URL fictícia para o arquivo
    const fileUrl = `/uploads/${fileId}-${fileName}`

    // URL fictícia para a imagem de capa (se fornecida)
    let imageUrl = "/digital-document-icon.png" // Imagem padrão
    if (image) {
      imageUrl = `/uploads/thumbnails/${fileId}-${image.name}`
    }

    // Inserir o arquivo no banco de dados
    await queryPool(
      `INSERT INTO files 
       (name, description, access, url, image_url, type, created_at, downloads) 
       VALUES (?, ?, ?, ?, ?, ?, NOW(), 0)`,
      [fileName, description, access, fileUrl, imageUrl, fileType],
    )

    return NextResponse.json({
      success: true,
      message: "Arquivo enviado com sucesso",
      file: {
        id: fileId,
        name: fileName,
        description,
        access,
        url: fileUrl,
        image_url: imageUrl,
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