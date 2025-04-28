import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"

// Função para excluir um arquivo
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    // Certifique-se de que params está disponível antes de acessar suas propriedades
    if (!params || !params.id) {
      return NextResponse.json({ success: false, message: "ID do arquivo não fornecido" }, { status: 400 })
    }

    const fileId = params.id

    // Primeiro, obter informações do arquivo para saber o caminho do arquivo físico
    const [file] = (await queryPool("SELECT * FROM files WHERE id = ?", [fileId])) as any[]

    if (!file) {
      return NextResponse.json({ success: false, message: "Arquivo não encontrado" }, { status: 404 })
    }

    // Excluir o arquivo do banco de dados
    await queryPool("DELETE FROM files WHERE id = ?", [fileId])

    // Se estivéssemos em um ambiente de produção, aqui excluiríamos o arquivo físico
    // Mas como estamos em um ambiente de desenvolvimento, vamos apenas simular isso
    console.log(`Arquivo físico seria excluído: ${file.url}`)

    return NextResponse.json({
      success: true,
      message: "Arquivo excluído com sucesso",
    })
  } catch (error) {
    console.error("Erro ao excluir arquivo:", error)
    return NextResponse.json({ success: false, message: "Erro ao excluir arquivo" }, { status: 500 })
  }
}

// Função para atualizar informações de um arquivo
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    // Certifique-se de que params está disponível antes de acessar suas propriedades
    if (!params || !params.id) {
      return NextResponse.json({ success: false, message: "ID do arquivo não fornecido" }, { status: 400 })
    }

    const fileId = params.id
    const data = await request.json()
    const { name, description, access, url, imageUrl } = data

    // Validar os dados
    if (!name || !description || !access || !url) {
      return NextResponse.json({ success: false, message: "Dados incompletos" }, { status: 400 })
    }

    // Atualizar o arquivo no banco de dados
    await queryPool("UPDATE files SET name = ?, description = ?, access = ?, url = ?, image_url = ? WHERE id = ?", [
      name,
      description,
      access,
      url,
      imageUrl,
      fileId,
    ])

    // Buscar o arquivo atualizado
    const [updatedFile] = (await queryPool("SELECT * FROM files WHERE id = ?", [fileId])) as any[]

    return NextResponse.json({
      success: true,
      message: "Arquivo atualizado com sucesso",
      file: updatedFile,
    })
  } catch (error) {
    console.error("Erro ao atualizar arquivo:", error)
    return NextResponse.json({ success: false, message: "Erro ao atualizar arquivo" }, { status: 500 })
  }
}
