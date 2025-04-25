import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  // Log the request URL
  console.log(`[Auth Debug] Request URL: ${request.url}`)

  // Check if it's an auth-related request
  if (request.nextUrl.pathname.startsWith("/api/auth")) {
    console.log(`[Auth Debug] Auth request detected: ${request.nextUrl.pathname}`)

    // Evitar logging de parâmetros sensíveis
    const params = new URLSearchParams(request.nextUrl.search)
    if (params.has("code")) {
      params.set("code", "[REDACTED]")
    }
    if (params.has("token")) {
      params.set("token", "[REDACTED]")
    }

    console.log(`[Auth Debug] Query params: ${params.toString()}`)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/api/auth/:path*", "/auth/:path*"],
}
