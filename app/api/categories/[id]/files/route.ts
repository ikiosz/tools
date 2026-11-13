import { NextResponse } from "next/server"
import { queryPool } from "@/lib/db"

export async function GET(request: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  try {
    const categoryId = params.id

    // Verificar se a categoria existe
    const category = (await queryPool(`SELECT id, name FROM file_categories WHERE id = ?`, [categoryId])) as any[]

    if (!category || category.length === 0) {
      return NextResponse.json({ success: false, message: "Categoria não encontrada" }, { status: 404 })
    }

    // Buscar arquivos da categoria (via coluna files.category_id)
    const files = await queryPool(
      `SELECT f.*
       FROM files f
       WHERE f.category_id = ?
       ORDER BY f.created_at DESC`,
      [categoryId],
    )

    return NextResponse.json({
      success: true,
      category: category[0],
      files,
    })
  } catch (error) {
    console.error("Erro ao buscar arquivos da categoria:", error)
    return NextResponse.json({ success: false, message: "Erro ao buscar arquivos da categoria" }, { status: 500 })
  }
}
