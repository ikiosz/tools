import { NextResponse } from "next/server"
import { query } from "@/lib/db"
import { verifyAuth } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    // Verificar autenticação
    const authResult = await verifyAuth(request)
    if (!authResult.success) {
      return NextResponse.json({ success: false, message: "Não autorizado" }, { status: 401 })
    }

    const { fileId } = await request.json()
    const currentDate = new Date()

    // Registrar o download no histórico
    await query("INSERT INTO downloadHistory (fileId, userId, downloadDate) VALUES (?, ?, ?)", [
      fileId,
      authResult.user.id,
      currentDate,
    ])

    // Incrementar o contador de downloads
    await query("UPDATE files SET downloads = downloads + 1 WHERE id = ?", [fileId])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Erro ao registrar download:", error)
    return NextResponse.json({ success: false, message: "Erro ao registrar download" }, { status: 500 })
  }
}
