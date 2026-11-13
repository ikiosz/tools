"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { downloadText } from "@/lib/translate-client"
import { cn } from "@/lib/utils"
import { AlertTriangle, CheckCircle2, Copy, Download, Eraser, Upload, Wand2, XCircle } from "lucide-react"
import type React from "react"
import { useDeferredValue, useMemo, useRef, useState } from "react"
import { isMap, isSeq, LineCounter, parseDocument } from "yaml"

type Issue = { level: "error" | "warning"; line?: number; col?: number; message: string }

const EXAMPLE = `Header:
  Type: ITEM_DB
  Version: 3

Body:
  - Id: 501
    AegisName: Red_Potion
    Name: Red Potion
    Type: Healing
    Buy: 10
    Weight: 70
    Script: |
      itemheal rand(45,65),0;
`

// Tipos de DB conhecidos do rAthena e a chave de identificação de cada entrada
const RATHENA_DB_KEYS: Record<string, string | null> = {
  ITEM_DB: "Id",
  MOB_DB: "Id",
  ITEM_CASH_DB: "Tab",
  BARTER_DB: "Name",
  QUEST_DB: "Id",
  SKILL_DB: "Id",
  PET_DB: "Mob",
  ITEM_GROUP_DB: "Group",
  MOB_AVAIL_DB: "Mob",
  ITEM_COMBO_DB: null,
  ACHIEVEMENT_DB: "Id",
  INSTANCE_DB: "Id",
  JOB_STATS: null,
  STATPOINT_DB: null,
  CASTLE_DB: "Id",
  ENCHANTGRADE_DB: "Type",
  REFINE_DB: "Group",
  SIZE_FIX_DB: "Weapon",
  ATTRIBUTE_DB: "Level",
  STATUS_DB: "Status",
  MAGIC_DECORATION_DB: null,
  EXP_GUILD_DB: "Level",
  PENALTY_DB: "Type",
  ITEM_PACKAGE_DB: "Group",
  ITEM_ENCHANT_DB: "Id",
  ITEM_REFORM_DB: "BaseItem",
  LAPHINE_SYNTHESIS_DB: "Item",
  LAPHINE_UPGRADE_DB: "Item",
  MOB_CHAT_DB: "Id",
  ITEM_RANDOMOPTION_DB: "Id",
  RANDOM_OPTION_GROUP: "Id",
  PLAYER_GROUP_DB: "Id",
  ELEMENTAL_DB: "Id",
  HOMUNCULUS_DB: "BaseClass",
  MERCENARY_DB: "Id",
  GUILD_SKILL_TREE_DB: "Id",
  SKILL_TREE_DB: "Job",
  CREATE_ARROW_DB: "Make",
  PRODUCE_DB: "Id",
  SPELLBOOK_DB: "Skill",
  ABRA_DB: "Skill",
  READING_SPELLBOOK_DB: "Skill",
  MAGIC_MUSHROOM_DB: "Skill",
  SKILL_NOCAST_DB: null,
  MOB_SUMMONABLE_DB: "Group",
  REPUTATION_DB: "Id",
  REPUTATION_GROUP_DB: "Id",
  CAPTCHA_DB: "Id",
}

// Mensagens mais comuns do parser traduzidas (as demais aparecem em inglês)
const PT_MESSAGES: [RegExp, string][] = [
  [/^Tabs are not allowed as indentation/, "Tab na indentação — o YAML só aceita espaços."],
  [/^Nested mappings are not allowed in compact mappings/, "Valor com \": \" no meio — coloque o texto entre aspas."],
  [/^Implicit keys need to be on a single line/, "Indentação errada: a linha não se encaixa no bloco anterior."],
  [/^Map keys must be unique/, "Campo repetido dentro da mesma entrada."],
  [/^All mapping items must start at the same column/, "Campos da mesma entrada com indentação diferente."],
  [/^All collection items must start at the same column/, "Itens da lista com indentação diferente."],
  [/^A block sequence may not be used as an implicit map key/, "Lista no lugar errado (verifique a indentação)."],
  [/^Missing closing "?quote/, "Aspas abertas e não fechadas."],
  [/^Unexpected scalar at node end/, "Texto sobrando no fim da linha (verifique aspas e indentação)."],
  [/^Bad indentation of a sequence/, "Indentação errada em um item de lista."],
]

function ptMessage(raw: string) {
  const first = raw.split("\n")[0].replace(/ at line \d+, column \d+:?$/, "")
  for (const [re, pt] of PT_MESSAGES) if (re.test(first)) return pt
  return first
}

function analyze(text: string): { issues: Issue[]; dbType?: string; entries?: number } {
  const issues: Issue[] = []
  if (!text.trim()) return { issues }

  // Tabs são proibidos na indentação do YAML (erro clássico de quem edita no Bloco de Notas)
  text.split(/\r?\n/).forEach((l, i) => {
    if (/^\s*\t/.test(l)) issues.push({ level: "error", line: i + 1, col: 1, message: "Tab na indentação — o YAML só aceita espaços." })
  })

  const lineCounter = new LineCounter()
  const doc = parseDocument(text, { lineCounter, prettyErrors: true, uniqueKeys: true })

  for (const e of doc.errors) {
    const pos = e.linePos?.[0] ?? lineCounter.linePos(e.pos[0])
    issues.push({ level: "error", line: pos?.line, col: pos?.col, message: ptMessage(e.message) })
  }
  for (const w of doc.warnings) {
    const pos = w.linePos?.[0] ?? lineCounter.linePos(w.pos[0])
    issues.push({ level: "warning", line: pos?.line, col: pos?.col, message: ptMessage(w.message) })
  }
  if (doc.errors.length) return { issues: dedupe(issues) }

  // Checagens específicas de arquivos do rAthena (Header + Body)
  const root = doc.contents
  if (!isMap(root) || !root.has("Header")) return { issues: dedupe(issues) }

  const posOf = (node: any) => {
    const off = node?.range?.[0]
    return off != null ? lineCounter.linePos(off) : undefined
  }

  const header = root.get("Header", true) as any
  const type = isMap(header) ? String(header.get("Type") ?? "") : ""
  const version = isMap(header) ? header.get("Version") : undefined
  if (!type) issues.push({ level: "error", ...posOf(header), message: "Header sem Type (ex.: Type: ITEM_DB)." })
  if (version == null) issues.push({ level: "error", ...posOf(header), message: "Header sem Version." })
  if (type && !(type in RATHENA_DB_KEYS))
    issues.push({ level: "warning", ...posOf(header), message: `Tipo "${type}" não é um DB conhecido do rAthena.` })

  const body = root.get("Body", true) as any
  if (body == null) {
    issues.push({ level: "warning", message: "Arquivo sem Body (nenhuma entrada)." })
    return { issues: dedupe(issues), dbType: type, entries: 0 }
  }
  if (!isSeq(body)) {
    issues.push({ level: "error", ...posOf(body), message: "Body deve ser uma lista (itens começando com \"- \")." })
    return { issues: dedupe(issues), dbType: type }
  }

  const key = RATHENA_DB_KEYS[type]
  const seen = new Map<string, number>()
  body.items.forEach((item: any, idx: number) => {
    const p = posOf(item)
    if (!isMap(item)) {
      issues.push({ level: "error", ...p, message: `Entrada ${idx + 1} do Body não é um mapa de campos.` })
      return
    }
    if (!key) return
    const id = item.get(key)
    if (id == null || id === "") {
      issues.push({ level: "error", ...p, message: `Entrada ${idx + 1} sem o campo obrigatório "${key}".` })
      return
    }
    const k = String(id)
    if (seen.has(k)) {
      issues.push({
        level: "warning",
        ...p,
        message: `${key} ${k} repetido (também na linha ${seen.get(k)}). O rAthena usa a última definição.`,
      })
    } else seen.set(k, p?.line ?? 0)
  })

  return { issues: dedupe(issues), dbType: type, entries: body.items.length }
}

function dedupe(list: Issue[]) {
  const seen = new Set<string>()
  return list
    .filter((i) => {
      const k = `${i.level}:${i.line}:${i.message}`
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
    .sort((a, b) => (a.line ?? 0) - (b.line ?? 0))
}

/** Correções seguras: não mexe na estrutura, só em coisas que nunca são intencionais. */
function safeFix(text: string) {
  let changes = 0
  const out = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => {
      let l = line.replace(/^[\t ]+/, (lead) => lead.replace(/\t/g, "  "))
      l = l.replace(/[ \t]+$/, "")
      if (l !== line) changes++
      return l
    })
    .join("\n")
  return { text: out, changes }
}

export function YamlValidator() {
  const { toast } = useToast()
  const [yamlInput, setYamlInput] = useState(EXAMPLE)
  const [fileName, setFileName] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const deferred = useDeferredValue(yamlInput)
  const result = useMemo(() => analyze(deferred), [deferred])
  const errors = result.issues.filter((i) => i.level === "error")
  const warnings = result.issues.filter((i) => i.level === "warning")
  const lineCount = yamlInput.split("\n").length

  const goToLine = (line?: number, col?: number) => {
    const ta = textareaRef.current
    if (!ta || !line) return
    const lines = yamlInput.split("\n")
    let pos = 0
    for (let i = 0; i < line - 1 && i < lines.length; i++) pos += lines[i].length + 1
    const start = pos + Math.max(0, (col ?? 1) - 1)
    const end = pos + (lines[line - 1]?.length ?? 0)
    ta.focus()
    ta.setSelectionRange(start, Math.max(start, end))
    // rola até a linha
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 18
    ta.scrollTop = Math.max(0, (line - 4) * lh)
  }

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setYamlInput(String(reader.result || ""))
      setFileName(file.name)
    }
    reader.readAsText(file, "utf-8")
  }

  const handleFix = () => {
    const { text, changes } = safeFix(yamlInput)
    setYamlInput(text)
    toast({
      title: changes ? "Correções aplicadas" : "Nada para corrigir automaticamente",
      description: changes
        ? `${changes} linha(s) ajustadas (tabs viraram espaços e espaços sobrando foram removidos).`
        : "Os erros restantes precisam ser corrigidos à mão — clique em um erro para ir até a linha.",
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input ref={fileInputRef} type="file" accept=".yml,.yaml,.txt" className="hidden" onChange={handleFileImport} />
        <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
          <Upload className="h-4 w-4" /> {fileName || "Abrir arquivo"}
        </Button>
        <Button variant="outline" size="sm" onClick={handleFix} disabled={!yamlInput}>
          <Wand2 className="h-4 w-4" /> Correção segura
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            navigator.clipboard.writeText(yamlInput)
            toast({ title: "Copiado!" })
          }}
          disabled={!yamlInput}
        >
          <Copy className="h-4 w-4" /> Copiar
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => downloadText(yamlInput, fileName || "arquivo.yml", "application/x-yaml")}
          disabled={!yamlInput}
        >
          <Download className="h-4 w-4" /> Baixar
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setYamlInput("")
            setFileName("")
          }}
        >
          <Eraser className="h-4 w-4" /> Limpar
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-1.5">
          <Label htmlFor="yaml-input" className="flex items-center justify-between">
            <span>Conteúdo YAML</span>
            <span className="text-xs font-normal text-muted-foreground">{lineCount} linhas</span>
          </Label>
          <Textarea
            id="yaml-input"
            ref={textareaRef}
            value={yamlInput}
            onChange={(e) => setYamlInput(e.target.value)}
            onKeyDown={(e) => {
              // Tab insere 2 espaços (YAML não aceita tab)
              if (e.key === "Tab") {
                e.preventDefault()
                const ta = e.currentTarget
                const { selectionStart: s, selectionEnd: en } = ta
                const next = yamlInput.slice(0, s) + "  " + yamlInput.slice(en)
                setYamlInput(next)
                requestAnimationFrame(() => ta.setSelectionRange(s + 2, s + 2))
              }
            }}
            spellCheck={false}
            placeholder="Cole aqui o seu arquivo .yml..."
            className="h-[52vh] font-mono text-xs leading-[18px]"
          />
        </div>

        <div className="space-y-3">
          <div
            className={cn(
              "flex items-center gap-3 rounded-lg border p-3",
              !yamlInput.trim()
                ? "bg-muted/40"
                : errors.length
                  ? "border-destructive/40 bg-destructive/10"
                  : "border-emerald-500/40 bg-emerald-500/10",
            )}
          >
            {!yamlInput.trim() ? (
              <span className="text-sm text-muted-foreground">Cole ou abra um arquivo para validar.</span>
            ) : errors.length ? (
              <>
                <XCircle className="h-5 w-5 shrink-0 text-destructive" />
                <div className="text-sm">
                  <p className="font-semibold">YAML inválido</p>
                  <p className="text-xs text-muted-foreground">
                    {errors.length} erro(s){warnings.length ? `, ${warnings.length} aviso(s)` : ""}
                  </p>
                </div>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                <div className="text-sm">
                  <p className="font-semibold">YAML válido</p>
                  <p className="text-xs text-muted-foreground">
                    {result.dbType ? `${result.dbType} · ${result.entries ?? 0} entradas` : "Sintaxe correta"}
                    {warnings.length ? ` · ${warnings.length} aviso(s)` : ""}
                  </p>
                </div>
              </>
            )}
          </div>

          {result.issues.length > 0 && (
            <ul className="max-h-[44vh] space-y-1.5 overflow-y-auto pr-1">
              {result.issues.map((issue, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => goToLine(issue.line, issue.col)}
                    className="flex w-full items-start gap-2 rounded-md border bg-card/60 p-2 text-left text-xs transition-colors hover:bg-accent"
                  >
                    {issue.level === "error" ? (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                    )}
                    <span className="flex-1">{issue.message}</span>
                    {issue.line && (
                      <Badge variant="outline" className="shrink-0 px-1.5 py-0 font-mono text-[10px]">
                        L{issue.line}
                      </Badge>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <p className="text-xs leading-relaxed text-muted-foreground">
            Valida a sintaxe com um parser YAML real e, em arquivos do rAthena (com <code>Header</code>), confere Type,
            Version, a lista <code>Body</code> e IDs repetidos. A correção segura só troca tabs por espaços e remove espaços
            no fim das linhas — nunca reorganiza o arquivo.
          </p>
        </div>
      </div>
    </div>
  )
}
