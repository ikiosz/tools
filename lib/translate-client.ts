// Utilitários compartilhados pelos tradutores (Item DB, Mob DB e Scripts).

export type ProgressFn = (done: number, total: number) => void

export const TRANSLATE_LANGUAGES = [
  { value: "pt", label: "Português" },
  { value: "es", label: "Espanhol" },
  { value: "en", label: "Inglês" },
  { value: "ko", label: "Coreano" },
  { value: "ja", label: "Japonês" },
  { value: "zh-CN", label: "Chinês" },
  { value: "fr", label: "Francês" },
  { value: "de", label: "Alemão" },
  { value: "ru", label: "Russo" },
  { value: "th", label: "Tailandês" },
  { value: "id", label: "Indonésio" },
]

const REQ_MAX_TEXTS = 200
const REQ_MAX_CHARS = 15_000

/**
 * Traduz uma lista de textos via /api/translate (em lotes). Devolve um Map
 * texto original -> traduzido. Textos repetidos são traduzidos uma vez só.
 */
export async function translateTexts(
  texts: string[],
  opts: { source?: string; target: string; onProgress?: ProgressFn; signal?: AbortSignal },
): Promise<Map<string, string>> {
  const unique = [...new Set(texts.filter((t) => t && t.trim()))]
  const result = new Map<string, string>()
  let done = 0
  opts.onProgress?.(0, unique.length)

  let batch: string[] = []
  let chars = 0

  const send = async () => {
    if (!batch.length) return
    if (opts.signal?.aborted) throw new DOMException("Cancelado", "AbortError")

    let lastError: unknown
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texts: batch, source: opts.source || "auto", target: opts.target }),
          signal: opts.signal,
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data?.error || `Erro ${res.status}`)
        batch.forEach((t, i) => result.set(t, data.translations?.[i] ?? t))
        lastError = undefined
        break
      } catch (e) {
        if ((e as Error)?.name === "AbortError") throw e
        lastError = e
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)))
      }
    }
    if (lastError) throw lastError

    done += batch.length
    opts.onProgress?.(done, unique.length)
    batch = []
    chars = 0
  }

  for (const t of unique) {
    if (batch.length >= REQ_MAX_TEXTS || chars + t.length > REQ_MAX_CHARS) await send()
    batch.push(t)
    chars += t.length
  }
  await send()
  return result
}

/**
 * Busca nomes oficiais no Divine Pride pelo proxy do site, UM por vez e com
 * intervalo — a API bloqueia (429) quem faz várias chamadas por segundo.
 * Observação: o Divine Pride só tem nomes em inglês e coreano.
 */
export async function fetchDivinePrideNames(
  ids: number[],
  opts: {
    kind: "Item" | "Monster"
    language: "en" | "ko"
    apiKey?: string
    onProgress?: ProgressFn
    onLog?: (msg: string) => void
    signal?: AbortSignal
  },
): Promise<Map<number, string>> {
  const out = new Map<number, string>()
  const unique = [...new Set(ids)]
  // "pt"/"en" -> inglês; qualquer código não suportado -> coreano.
  const lang = opts.language === "en" ? "en" : "ko-KR"
  let done = 0
  opts.onProgress?.(0, unique.length)

  for (const id of unique) {
    if (opts.signal?.aborted) throw new DOMException("Cancelado", "AbortError")
    let wait = 1100
    for (let attempt = 0; attempt < 5; attempt++) {
      const keyParam = opts.apiKey ? `&apiKey=${encodeURIComponent(opts.apiKey)}` : ""
      const res = await fetch(
        `/api/proxy/divine-pride?endpoint=${opts.kind}/${id}&language=${lang}${keyParam}`,
        { signal: opts.signal },
      ).catch((e) => {
        if (e?.name === "AbortError") throw e
        return null
      })
      if (res && res.ok) {
        const data = await res.json().catch(() => null)
        if (data?.name) out.set(id, data.name)
        // Resposta veio do cache do servidor: não precisa esperar.
        if (res.headers.get("X-Cache") === "HIT") wait = 0
        break
      }
      if (res && res.status === 404) {
        opts.onLog?.(`#${id}: não existe no Divine Pride`)
        break
      }
      if (res && res.status === 429) {
        opts.onLog?.(`Limite da API atingido, aguardando ${Math.round(wait * 2) / 1000}s...`)
        await new Promise((r) => setTimeout(r, wait * 2))
        wait *= 2
        continue
      }
      opts.onLog?.(`#${id}: erro ${res ? res.status : "de rede"}`)
      break
    }
    done++
    opts.onProgress?.(done, unique.length)
    if (wait) await new Promise((r) => setTimeout(r, wait))
  }
  return out
}

// ── YAML do rAthena ─────────────────────────────────────────────────────────

export interface YamlNameEntry {
  id: number
  field: string
  value: string
  line: number
}

/** Lê o valor de um escalar YAML simples ("x", 'x' ou x). */
function readScalar(raw: string): string {
  const v = raw.trim()
  if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
    try {
      return JSON.parse(v)
    } catch {
      return v.slice(1, -1)
    }
  }
  if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) return v.slice(1, -1).replace(/''/g, "'")
  // Remove comentário no fim da linha
  return v.replace(/\s+#.*$/, "")
}

/** Escreve um escalar YAML, usando aspas só quando necessário. */
export function writeScalar(value: string): string {
  const needsQuotes =
    value === "" ||
    /^[\s\-?:,\[\]{}#&*!|>'"%@`~]/.test(value) ||
    /[:#]\s|:$|\s#|\s$/.test(value) ||
    /^(true|false|yes|no|null|~|on|off)$/i.test(value) ||
    /^[-+]?(\d|\.\d)/.test(value)
  return needsQuotes ? JSON.stringify(value) : value
}

/**
 * Encontra os campos (ex.: Name) de cada entrada "- Id: N" de um arquivo YAML
 * do rAthena SEM reformatar o arquivo — assim comentários, cabeçalho e
 * ordem dos campos continuam iguais ao original.
 */
export function extractYamlNames(text: string, fields: string[]): { entries: YamlNameEntry[]; lines: string[] } {
  const lines = text.split(/\r?\n/)
  const entries: YamlNameEntry[] = []
  let currentId: number | null = null
  let entryIndent = -1
  const fieldRe = new RegExp(`^(\\s*)(${fields.join("|")}):\\s*(.*)$`)

  lines.forEach((line, i) => {
    const idMatch = line.match(/^(\s*)-\s+Id:\s*(\d+)/)
    if (idMatch) {
      currentId = Number(idMatch[2])
      entryIndent = idMatch[1].length
      return
    }
    if (currentId === null) return
    const m = line.match(fieldRe)
    // O campo precisa estar no nível da entrada (indentação maior que o "- ").
    if (m && m[1].length > entryIndent && m[1].length <= entryIndent + 4 && m[3].trim()) {
      entries.push({ id: currentId, field: m[2], value: readScalar(m[3]), line: i })
    }
  })

  return { entries, lines }
}

/** Aplica os novos valores nas linhas originais e devolve o texto. */
export function applyYamlNames(lines: string[], entries: YamlNameEntry[], newValue: (e: YamlNameEntry) => string | undefined) {
  const copy = [...lines]
  for (const e of entries) {
    const v = newValue(e)
    if (v === undefined || v === e.value) continue
    copy[e.line] = copy[e.line].replace(/^(\s*\w+:\s*).*$/, (_, prefix) => prefix + writeScalar(v))
  }
  return copy.join("\n")
}

export function downloadText(content: string, fileName: string, type = "text/plain") {
  const blob = new Blob([content], { type: `${type};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
