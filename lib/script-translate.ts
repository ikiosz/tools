// Tradução de scripts NPC do rAthena: extrai só os textos de diálogo, protege
// códigos especiais e devolve o script com a mesma estrutura.

const DIALOG_CMD =
  /\b(mes|mesf|menu|select|prompt|dispbottom|announce|mapannounce|areaannounce|npctalk|message|unittalk|showscript|input)\b/i
const OPTION_CMD = /\b(menu|select|prompt)\b/i

// Códigos que não podem ser traduzidos: cores ^RRGGBB, tags do cliente
// (<ITEM>..</ITEM>, <URL>..</URL>, <NAVI>..</NAVI>, <INFO>..</INFO>),
// formatos %s/%d e quebras \n.
const PROTECT = /(\^[0-9A-Fa-f]{6}|<(ITEM|URL|NAVI|INFO|TIPBOX)>[\s\S]*?<\/\2>|%[-+ 0#]*\d*(?:\.\d+)?[sdifxXuc]|\\n)/g

/** Divide a linha em trechos de código e strings ("..."), ignorando comentários // fora de string. */
function scanLine(line: string) {
  const parts: { type: "code" | "str"; text: string }[] = []
  let i = 0
  let buf = ""
  while (i < line.length) {
    const ch = line[i]
    if (ch === "/" && line[i + 1] === "/") {
      buf += line.slice(i)
      break
    }
    if (ch === '"') {
      if (buf) parts.push({ type: "code", text: buf })
      buf = ""
      let j = i + 1
      let s = ""
      while (j < line.length && line[j] !== '"') {
        if (line[j] === "\\" && j + 1 < line.length) {
          s += line[j] + line[j + 1]
          j += 2
          continue
        }
        s += line[j]
        j++
      }
      if (j >= line.length) {
        // string sem fechar: trata o resto como código
        buf = line.slice(i)
        break
      }
      parts.push({ type: "str", text: s })
      i = j + 1
      continue
    }
    buf += ch
    i++
  }
  if (buf) parts.push({ type: "code", text: buf })
  return parts
}

interface Piece {
  /** texto enviado para tradução (com marcadores no lugar dos códigos) */
  masked: string
  tokens: string[]
  lead: string
  trail: string
}

function maskPiece(raw: string): Piece | null {
  const lead = raw.match(/^\s*/)![0]
  const trail = raw.slice(lead.length).match(/\s*$/)![0]
  // \" vira " para o tradutor; as aspas são escapadas de novo no unmask.
  const core = raw.slice(lead.length, raw.length - trail.length).replace(/\\"/g, '"')
  const tokens: string[] = []
  const masked = core.replace(PROTECT, (m) => {
    tokens.push(m)
    return `[__${tokens.length - 1}__]`
  })
  // Sem letras para traduzir (só números, códigos, pontuação)
  if (!/\p{L}{2,}/u.test(masked.replace(/\[__\d+__\]/g, ""))) return null
  return { masked, tokens, lead, trail }
}

function unmask(p: Piece, translated: string): string | null {
  let out = translated
  for (let k = 0; k < p.tokens.length; k++) {
    const re = new RegExp(`\\[\\s*__\\s*${k}\\s*__\\s*\\]`)
    if (!re.test(out)) return null // o tradutor estragou um código: mantém o original
    out = out.replace(re, () => p.tokens[k])
  }
  return p.lead + out.replace(/(?<!\\)"/g, '\\"') + p.trail
}

function piecesOf(str: string, isOption: boolean): string[] {
  // Em menu/select, ":" separa as opções: traduz cada uma separadamente.
  return isOption ? str.split(":") : [str]
}

/** Lista os textos (já mascarados) que precisam ser traduzidos. */
export function collectScriptTexts(script: string): string[] {
  const texts: string[] = []
  for (const line of script.split(/\r?\n/)) {
    if (!DIALOG_CMD.test(line) || /^\s*\/\//.test(line)) continue
    const isOption = OPTION_CMD.test(line)
    for (const part of scanLine(line)) {
      if (part.type !== "str") continue
      for (const raw of piecesOf(part.text, isOption)) {
        const p = maskPiece(raw)
        if (p) texts.push(p.masked)
      }
    }
  }
  return texts
}

/** Aplica as traduções (mapa texto mascarado -> traduzido) e devolve o script. */
export function applyScriptTranslations(script: string, map: Map<string, string>): { script: string; changed: number } {
  let changed = 0
  const eol = script.includes("\r\n") ? "\r\n" : "\n"
  const lines = script.split(/\r?\n/).map((line) => {
    if (!DIALOG_CMD.test(line) || /^\s*\/\//.test(line)) return line
    const isOption = OPTION_CMD.test(line)
    return scanLine(line)
      .map((part) => {
        if (part.type === "code") return part.text
        const out = piecesOf(part.text, isOption).map((raw) => {
          const p = maskPiece(raw)
          if (!p) return raw
          const t = map.get(p.masked)
          if (!t) return raw
          const restored = unmask(p, t)
          if (restored === null) return raw
          // ":" traduzido dentro de uma opção criaria uma opção nova
          const safe = isOption ? restored.replace(/:/g, " -") : restored
          if (safe !== raw) changed++
          return safe
        })
        return `"${out.join(":")}"`
      })
      .join("")
  })
  return { script: lines.join(eol), changed }
}
