import { NextResponse } from "next/server"
import { query } from "@/lib/db"
import { verifyAuth } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    // Obter o ID do arquivo da requisição
    const { fileId } = await request.json()

    // Verificar autenticação (opcional, podemos registrar downloads anônimos também)
    let userId = null
    try {
      const authResult = await verifyAuth(request)
      if (authResult.success) {
        userId = authResult.user.id
      }
    } catch (error) {
      console.log("Usuário não autenticado, registrando download anônimo")
    }

    const currentDate = new Date().toISOString().slice(0, 19).replace("T", " ")

    // Incrementar o contador de downloads
    await query("UPDATE files SET downloads = downloads + 1 WHERE id = ?", [fileId])

    // Registrar o download no histórico (se o usuário estiver autenticado)
    if (userId) {
      await query("INSERT INTO download_history (file_id, user_id, download_date) VALUES (?, ?, ?)", [
        fileId,
        userId,
        currentDate,
      ])
    }

    return NextResponse.json({
      success: true,
      message: "Download registrado com sucesso",
    })
  } catch (error) {
    console.error("Erro ao registrar download:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao registrar download",
      },
      { status: 500 },
    )
  }
}
