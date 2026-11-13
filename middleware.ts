import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "@/lib/auth"

export async function middleware(request: NextRequest) {
  const session = await auth()

  // Se o usuário estiver autenticado, registre o logins
  if (session?.user?.id) {
    try {
      const userId = session.user.id

      // Obter informações do request
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0] ||
        request.headers.get("x-real-ip") ||
        "0.0.0.0"

      const userAgent = request.headers.get("user-agent") || ""

      // Verificar se este é um novo login (para não registrar cada página visitada)
      const isNewLogin = !request.cookies.has("logged_in")

      if (isNewLogin) {
        // A localização é resolvida pelo endpoint de histórico (fora do caminho
        // do request) para não bloquear o carregamento da página com uma
        // chamada HTTP externa de geolocalização.
        const location = null

        // Determinar informações do dispositivo
        let deviceInfo = "Desconhecido"
        if (userAgent) {
          // Detectar se é dispositivo móvel
          const isMobile = /mobile|android|iphone|ipad|ipod/i.test(userAgent)

          // Detectar o navegador
          // A ordem importa: Edge e Opera também contêm "Chrome", e o Chrome
          // contém "Safari" no user agent.
          let browser = "Desconhecido"
          if (/Edg\//.test(userAgent)) browser = "Edge"
          else if (/OPR\/|Opera/.test(userAgent)) browser = "Opera"
          else if (userAgent.includes("Firefox")) browser = "Firefox"
          else if (userAgent.includes("Chrome")) browser = "Chrome"
          else if (userAgent.includes("Safari")) browser = "Safari"

          // Detectar sistema operacional
          // Android contém "Linux" e iPhone/iPad contêm "Mac OS X": testar antes.
          let os = "Desconhecido"
          if (userAgent.includes("Android")) os = "Android"
          else if (/iPhone|iPad|iPod/.test(userAgent)) os = "iOS"
          else if (userAgent.includes("Windows")) os = "Windows"
          else if (userAgent.includes("Mac")) os = "MacOS"
          else if (userAgent.includes("Linux")) os = "Linux"

          deviceInfo = `${isMobile ? "Mobile" : "Desktop"}, ${browser}, ${os}`
        }

        // Registrar o login chamando a API
        await fetch(`${request.nextUrl.origin}/api/users/${userId}/login-history`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: request.headers.get("cookie") || "",
          },
          body: JSON.stringify({
            ip,
            location,
            userAgent,
            deviceInfo,
          }),
        }).catch((err) => console.error("Erro ao registrar login:", err))

        // Definir cookie para evitar múltiplos registros
        const response = NextResponse.next()
        response.cookies.set("logged_in", "1", {
          maxAge: 86400, // 24 horas
          httpOnly: true,
          sameSite: "lax",
        })

        return response
      }
    } catch (error) {
      console.error("Erro no middleware de login:", error)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Executar apenas na primeira página após login
    "/dashboard",
    "/profile",
    "/",
    "/api/auth/callback/:path*",
  ],
}
