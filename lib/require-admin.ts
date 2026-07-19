import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

// Garante que a requisição vem de um usuário autenticado.
// Retorna { session } em caso de sucesso, ou { response } com o erro pronto.
export async function requireAuth() {
  const session = await auth()
  if (!session?.user) {
    return { response: NextResponse.json({ error: "Não autenticado" }, { status: 401 }) }
  }
  return { session }
}

// Garante que a requisição vem de um administrador.
export async function requireAdmin() {
  const session = await auth()
  if (!session?.user) {
    return { response: NextResponse.json({ error: "Não autenticado" }, { status: 401 }) }
  }
  if ((session.user as any).role !== "admin") {
    return { response: NextResponse.json({ error: "Acesso negado" }, { status: 403 }) }
  }
  return { session }
}
