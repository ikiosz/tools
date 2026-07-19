import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const fileId = params.id

    // Verificar se o arquivo existe
    const [file] = (await queryPool("SELECT * FROM files WHERE id = ?", [fileId])) as any[]

    if (!file) {
      return NextResponse.json({ success: false, message: "Arquivo não encontrado" }, { status: 404 })
    }

    // Incrementar o contador de downloads
    await queryPool("UPDATE files SET downloads = downloads + 1 WHERE id = ?", [fileId])

    // Em um ambiente real, redirecionaríamos para o arquivo ou o serviríamos
    // Para este exemplo, vamos apenas retornar a URL do arquivo

    return NextResponse.json({
      success: true,
      url: file.url,
      name: file.name,
    })
  } catch (error) {
    console.error("Erro ao processar download:", error)
    return NextResponse.json({ success: false, message: "Erro ao processar download" }, { status: 500 })
  }
}
