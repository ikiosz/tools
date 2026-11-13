import { type NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

/**
 * Tradução em lote (usada pelos tradutores de Item DB, Mob DB e Scripts).
 *
 * Recebe { texts: string[], source?: string, target: string } e devolve
 * { translations: string[] } na MESMA ordem. Agrupa vários textos por
 * requisição (separados por quebra de linha) para ser rápido e não estourar
 * limite, e guarda em cache por instância.
 */

const MAX_TEXTS = 500
const MAX_TOTAL_CHARS = 60_000
const CHUNK_CHARS = 4_000
const LANGS = new Set(["auto", "pt", "en", "es", "ko", "ja", "zh-CN", "fr", "de", "it", "ru", "th", "id", "vi", "tl"])

type CacheEntry = { value: string; expires: number }
const cache = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000
const MAX_CACHE = 50_000

function cacheGet(key: string) {
  const hit = cache.get(key)
  if (!hit) return undefined
  if (Date.now() > hit.expires) {
    cache.delete(key)
    return undefined
  }
  return hit.value
}

function cacheSet(key: string, value: string) {
  if (cache.size >= MAX_CACHE) {
    const oldest = cache.keys().next().value
    if (oldest !== undefined) cache.delete(oldest)
  }
  cache.set(key, { value, expires: Date.now() + CACHE_TTL_MS })
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function googleTranslate(text: string, source: string, target: string, attempt = 0): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
    source,
  )}&tl=${encodeURIComponent(target)}&dt=t`
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      "User-Agent": "Mozilla/5.0 (compatible; ToolsHelpRathena/1.0)",
    },
    body: new URLSearchParams({ q: text }).toString(),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  })

  if (res.status === 429 || res.status >= 500) {
    if (attempt < 3) {
      await sleep(1000 * 2 ** attempt)
      return googleTranslate(text, source, target, attempt + 1)
    }
  }
  if (!res.ok) throw new Error(`Serviço de tradução respondeu ${res.status}`)

  const data = await res.json()
  // data[0] é uma lista de segmentos [traduzido, original, ...]. Juntar TODOS
  // (pegar só o primeiro cortava textos com mais de uma frase).
  if (!Array.isArray(data?.[0])) return text
  return (data[0] as any[]).map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : "")).join("")
}

/** Mantém a maiúscula inicial do original ("Jellopy" -> "gelatina" vira "Gelatina"). */
function matchCase(original: string, translated: string) {
  if (!translated) return original
  const o = original.trim()[0]
  const t = translated[0]
  if (o && o === o.toUpperCase() && o !== o.toLowerCase() && t !== t.toUpperCase()) {
    return t.toUpperCase() + translated.slice(1)
  }
  return translated
}

async function translateChunk(texts: string[], source: string, target: string): Promise<string[]> {
  const joined = texts.join("\n")
  const out = await googleTranslate(joined, source, target)
  const lines = out.split("\n")
  if (lines.length === texts.length) return lines.map((l, i) => matchCase(texts[i], l.trim()))

  // Se o serviço juntou/separou linhas, traduz um por um (mais lento, mas correto).
  const result: string[] = []
  for (const t of texts) {
    result.push(matchCase(t, (await googleTranslate(t, source, target)).trim()))
  }
  return result
}

export async function POST(request: NextRequest) {
  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 })
  }

  const texts: unknown = body?.texts
  const source = String(body?.source || "auto")
  const target = String(body?.target || "pt")

  if (!Array.isArray(texts) || texts.some((t) => typeof t !== "string")) {
    return NextResponse.json({ error: "'texts' deve ser uma lista de strings" }, { status: 400 })
  }
  if (texts.length > MAX_TEXTS) {
    return NextResponse.json({ error: `Máximo de ${MAX_TEXTS} textos por requisição` }, { status: 413 })
  }
  if ((texts as string[]).reduce((n, t) => n + t.length, 0) > MAX_TOTAL_CHARS) {
    return NextResponse.json({ error: "Texto grande demais para uma requisição" }, { status: 413 })
  }
  if (!LANGS.has(source) || !LANGS.has(target) || target === "auto") {
    return NextResponse.json({ error: "Idioma não suportado" }, { status: 400 })
  }

  const translations: string[] = new Array(texts.length)
  const pending: { index: number; text: string }[] = []

  ;(texts as string[]).forEach((raw, index) => {
    // Quebras de linha separam os itens do lote, então não podem existir dentro de um texto.
    const text = raw.replace(/[\r\n]+/g, " ")
    if (!text.trim()) {
      translations[index] = raw
      return
    }
    const hit = cacheGet(`${source}>${target}:${text}`)
    if (hit !== undefined) translations[index] = hit
    else pending.push({ index, text })
  })

  try {
    // Agrupa os pendentes em blocos de até CHUNK_CHARS caracteres.
    let chunk: typeof pending = []
    let size = 0
    const flush = async () => {
      if (!chunk.length) return
      const out = await translateChunk(
        chunk.map((c) => c.text),
        source,
        target,
      )
      chunk.forEach((c, i) => {
        translations[c.index] = out[i]
        cacheSet(`${source}>${target}:${c.text}`, out[i])
      })
      chunk = []
      size = 0
    }
    for (const p of pending) {
      if (size + p.text.length + 1 > CHUNK_CHARS) await flush()
      chunk.push(p)
      size += p.text.length + 1
    }
    await flush()
  } catch (error) {
    console.error("Erro na tradução:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Falha ao traduzir" },
      { status: 502 },
    )
  }

  return NextResponse.json({ translations })
}
