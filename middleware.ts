import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"
import { getLocationFromIP, getLocationFromIPAlternative } from "@/lib/geo-location"

export async function middleware(request: NextRequest) {
  const session = await getToken({ req: request })

  // Se o usuário estiver autenticado, registre o logins
  if (session?.sub) {
    try {
      const userId = session.sub

      // Obter informações do request
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0] ||
        request.headers.get("x-real-ip") ||
        request.ip ||
        "0.0.0.0"

      const userAgent = request.headers.get("user-agent") || ""

      // Verificar se este é um novo login (para não registrar cada página visitada)
      const isNewLogin = !request.cookies.has("logged_in")

      if (isNewLogin) {
        // Obter localização baseada no IP
        let location = await getLocationFromIP(ip)

        // Se o primeiro serviço falhar, tentar o alternativo
        if (!location) {
          location = await getLocationFromIPAlternative(ip)
        }

        // Determinar informações do dispositivo
        let deviceInfo = "Desconhecido"
        if (userAgent) {
          // Detectar se é dispositivo móvel
          const isMobile = /mobile|android|iphone|ipad|ipod/i.test(userAgent)

          // Detectar o navegador
          let browser = "Desconhecido"
          if (userAgent.includes("Chrome")) browser = "Chrome"
          else if (userAgent.includes("Firefox")) browser = "Firefox"
          else if (userAgent.includes("Safari")) browser = "Safari"
          else if (userAgent.includes("Edge")) browser = "Edge"
          else if (userAgent.includes("Opera") || userAgent.includes("OPR")) browser = "Opera"

          // Detectar sistema operacional
          let os = "Desconhecido"
          if (userAgent.includes("Windows")) os = "Windows"
          else if (userAgent.includes("Mac")) os = "MacOS"
          else if (userAgent.includes("Linux")) os = "Linux"
          else if (userAgent.includes("Android")) os = "Android"
          else if (userAgent.includes("iOS") || userAgent.includes("iPhone") || userAgent.includes("iPad")) os = "iOS"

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
