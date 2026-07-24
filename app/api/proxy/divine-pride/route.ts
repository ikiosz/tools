import { type NextRequest, NextResponse } from "next/server"
import { DEFAULT_DIVINE_PRIDE_API_KEY } from "@/lib/divine-pride-api"

export const dynamic = "force-dynamic"

// ── Cache em memória (por instância serverless) ──────────────────────────────
// A chave do cache IGNORA o apiKey de propósito: assim todos os usuários
// compartilham o mesmo cache e a chave padrão do site é chamada o mínimo
// possível. Nomes de item/monstro praticamente nunca mudam, então o TTL é longo.
type CacheEntry = { data: unknown; expires: number }
const cache = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 24 * 60 * 60 * 1000 // 24h
const MAX_ENTRIES = 5000

function getCached(key: string): unknown | null {
  const hit = cache.get(key)
  if (!hit) return null
  if (Date.now() > hit.expires) {
    cache.delete(key)
    return null
  }
  // Reinsere para aproximar um LRU simples (mais recente vai pro fim).
  cache.delete(key)
  cache.set(key, hit)
  return hit.data
}

function setCached(key: string, data: unknown) {
  if (cache.size >= MAX_ENTRIES) {
    const oldest = cache.keys().next().value
    if (oldest !== undefined) cache.delete(oldest)
  }
  cache.set(key, { data, expires: Date.now() + CACHE_TTL_MS })
}

export async function GET(request: NextRequest) {
  try {
    // Extrair parâmetros da URL
    const searchParams = request.nextUrl.searchParams
    const endpoint = searchParams.get("endpoint")
    const language = searchParams.get("language") || "pt"

    if (!endpoint) {
      return NextResponse.json({ error: "Parâmetro 'endpoint' é obrigatório" }, { status: 400 })
    }

    // A chave fica no SERVIDOR: se o cliente não mandar uma (o normal), usamos a
    // chave padrão do site. Assim a chave nunca aparece no navegador do usuário.
    const apiKey =
      searchParams.get("apiKey") || process.env.DIVINE_PRIDE_API_KEY || DEFAULT_DIVINE_PRIDE_API_KEY

    // Cache por endpoint+idioma (sem o apiKey).
    const cacheKey = `${language}:${endpoint}`
    const cached = getCached(cacheKey)
    if (cached !== null) {
      return NextResponse.json(cached, {
        headers: { "X-Cache": "HIT", "Cache-Control": "public, max-age=86400" },
      })
    }

    // Construir URL da API Divine Pride
    const apiUrl = `https://www.divine-pride.net/api/database/${endpoint}?apiKey=${apiKey}`

    // Fazer a requisição para a API
    const response = await fetch(apiUrl, {
      headers: {
        Accept: "application/json",
        "Accept-Language": language,
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
      cache: "no-store",
    })

    // Se a resposta não for ok, retornar o erro (não cacheia erros)
    if (!response.ok) {
      return NextResponse.json(
        {
          error: `API Divine Pride retornou erro: ${response.status} ${response.statusText}`,
          status: response.status,
          statusText: response.statusText,
        },
        { status: response.status },
      )
    }

    // Obter os dados da resposta
    const data = await response.json()

    // Guarda no cache apenas respostas boas
    setCached(cacheKey, data)

    // Retornar os dados
    return NextResponse.json(data, {
      headers: { "X-Cache": "MISS", "Cache-Control": "public, max-age=86400" },
    })
  } catch (error) {
    console.error("Erro no proxy Divine Pride:", error)
    return NextResponse.json(
      { error: `Erro ao acessar a API: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 },
    )
  }
}
