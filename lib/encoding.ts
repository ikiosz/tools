// O cliente do Ragnarok e os arquivos .txt do rAthena usam ANSI (Windows-1252
// no bRO/LATAM). Um arquivo salvo em UTF-8 faz "Você" aparecer como "VocÃª".

let cp1252Map: Map<string, number> | null = null

function getCp1252Map() {
  if (cp1252Map) return cp1252Map
  const dec = new TextDecoder("windows-1252")
  cp1252Map = new Map()
  for (let b = 0; b < 256; b++) {
    const ch = dec.decode(new Uint8Array([b]))
    if (!cp1252Map.has(ch)) cp1252Map.set(ch, b)
  }
  return cp1252Map
}

// Caracteres comuns que não existem no Windows-1252 e um substituto legível
const FALLBACK: Record<string, string> = { "✓": "v", "✔": "v", "✗": "x", "★": "*", "→": "->", "←": "<-", "•": "*" }

/** Converte texto para bytes Windows-1252. Devolve também quantos caracteres não couberam. */
export function encodeCp1252(text: string): { bytes: Uint8Array; lost: number } {
  const map = getCp1252Map()
  const out: number[] = []
  let lost = 0
  for (const ch of text) {
    const b = map.get(ch)
    if (b !== undefined) {
      out.push(b)
      continue
    }
    const sub = FALLBACK[ch]
    if (sub) {
      for (const c of sub) out.push(c.charCodeAt(0))
      continue
    }
    lost++
    out.push(0x3f) // "?"
  }
  return { bytes: new Uint8Array(out), lost }
}

export type TextEncodingName = "windows-1252" | "utf-8"

/** Lê um arquivo de texto no encoding indicado. */
export async function readFileAs(file: File, encoding: string): Promise<string> {
  const buf = await file.arrayBuffer()
  return new TextDecoder(encoding).decode(buf)
}

/** Detecta se um arquivo é UTF-8 válido (senão provavelmente é ANSI). */
export async function looksLikeUtf8(file: File): Promise<boolean> {
  const buf = await file.arrayBuffer()
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(buf)
    return true
  } catch {
    return false
  }
}

/** Baixa um texto no encoding escolhido (ANSI por padrão, que é o que o RO/rAthena esperam). */
export function downloadEncoded(content: string, fileName: string, encoding: TextEncodingName = "windows-1252") {
  let blob: Blob
  let lost = 0
  if (encoding === "windows-1252") {
    const r = encodeCp1252(content)
    lost = r.lost
    blob = new Blob([r.bytes], { type: "text/plain;charset=windows-1252" })
  } else {
    blob = new Blob([content], { type: "text/plain;charset=utf-8" })
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return { lost }
}
