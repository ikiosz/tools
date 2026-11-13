"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { downloadEncoded, looksLikeUtf8, readFileAs, type TextEncodingName } from "@/lib/encoding"
import { ChevronLeft, ChevronRight, FileText, Plus, Save, Search, Upload } from "lucide-react"
import type React from "react"
import { useMemo, useRef, useState } from "react"

type Row = { id: string; text: string }
/** "msgstring": uma mensagem por linha terminando em "#" (o nº da linha é o ID). "csv": id,texto */
type Format = "msgstring" | "csv"

const PAGE_SIZE = 100

function parse(content: string): { rows: Row[]; format: Format } {
  const lines = content.replace(/\r\n?/g, "\n").split("\n")
  if (lines.length && lines[lines.length - 1] === "") lines.pop()

  // msgstringtable.txt: quase todas as linhas terminam com "#"
  const hashLines = lines.filter((l) => l.endsWith("#")).length
  if (hashLines >= Math.max(1, lines.length * 0.6)) {
    return {
      format: "msgstring",
      rows: lines.map((l, i) => ({ id: String(i), text: l.endsWith("#") ? l.slice(0, -1) : l })),
    }
  }

  const rows: Row[] = []
  for (const line of lines) {
    if (!line.trim()) continue
    const idx = line.indexOf(",")
    if (idx === -1) rows.push({ id: "", text: line })
    else rows.push({ id: line.slice(0, idx).trim(), text: line.slice(idx + 1) })
  }
  return { format: "csv", rows }
}

function serialize(rows: Row[], format: Format) {
  if (format === "msgstring") return rows.map((r) => `${r.text}#`).join("\r\n") + "\r\n"
  return rows.map((r) => `${r.id},${r.text}`).join("\r\n") + "\r\n"
}

export function CsvConverter() {
  const { toast } = useToast()
  const [rows, setRows] = useState<Row[]>([])
  const [format, setFormat] = useState<Format>("msgstring")
  const [fileName, setFileName] = useState("msgstringtable.txt")
  const [encoding, setEncoding] = useState<TextEncodingName>("windows-1252")
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [lastFile, setLastFile] = useState<File | null>(null)

  const load = async (file: File, enc?: TextEncodingName) => {
    try {
      // Arquivos do cliente costumam ser ANSI; se for UTF-8 válido, usa UTF-8.
      const chosen: TextEncodingName = enc ?? ((await looksLikeUtf8(file)) ? "utf-8" : "windows-1252")
      const content = await readFileAs(file, chosen)
      const parsed = parse(content)
      setRows(parsed.rows)
      setFormat(parsed.format)
      setEncoding(chosen)
      setFileName(file.name)
      setLastFile(file)
      setPage(0)
      setQuery("")
      toast({
        title: "Arquivo carregado",
        description: `${parsed.rows.length} linhas · ${parsed.format === "msgstring" ? "msgstringtable" : "CSV"} · ${
          chosen === "utf-8" ? "UTF-8" : "ANSI"
        }`,
      })
    } catch {
      toast({ title: "Erro", description: "Não foi possível ler o arquivo.", variant: "destructive" })
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = "" // permite reabrir o mesmo arquivo
    if (file) load(file)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const all = rows.map((r, index) => ({ ...r, index }))
    if (!q) return all
    return all.filter((r) => r.text.toLowerCase().includes(q) || r.id === q)
  }, [rows, query])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pages - 1)
  const visible = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  const update = (index: number, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)))

  const addRow = () => {
    setRows((prev) => [...prev, { id: format === "msgstring" ? String(prev.length) : "", text: "" }])
    setQuery("")
    setPage(Math.floor(rows.length / PAGE_SIZE))
  }

  const save = () => {
    const { lost } = downloadEncoded(serialize(rows, format), fileName, encoding)
    toast({
      title: "Arquivo salvo",
      description:
        lost > 0
          ? `${lost} caractere(s) não existem em ANSI e viraram "?". Salve em UTF-8 se precisar deles.`
          : `${fileName} salvo em ${encoding === "utf-8" ? "UTF-8" : "ANSI (Windows-1252)"}.`,
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.csv"
          onChange={handleFileSelect}
          className="hidden"
        />
        <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
          <Upload className="h-4 w-4" /> {rows.length ? fileName : "Abrir msgstringtable.txt"}
        </Button>
        <Select
          value={encoding}
          onValueChange={(v) => {
            setEncoding(v as TextEncodingName)
            // Relê o arquivo com o novo encoding (corrige acentos quebrados)
            if (lastFile) load(lastFile, v as TextEncodingName)
          }}
        >
          <SelectTrigger className="h-9 w-[190px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="windows-1252">ANSI (Windows-1252)</SelectItem>
            <SelectItem value="utf-8">UTF-8</SelectItem>
          </SelectContent>
        </Select>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm" onClick={addRow} disabled={rows.length === 0}>
            <Plus className="h-4 w-4" /> Nova linha
          </Button>
          <Button size="sm" onClick={save} disabled={rows.length === 0}>
            <Save className="h-4 w-4" /> Salvar
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed py-12 text-center">
          <FileText className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">Nenhum arquivo carregado</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Abra o <code>msgstringtable.txt</code> do seu cliente (pasta data) ou um CSV no formato <code>id,texto</code>.
          </p>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(0)
              }}
              placeholder="Buscar texto ou ID da linha..."
              className="pl-9"
            />
          </div>

          <div className="overflow-hidden rounded-lg border">
            <div className="grid grid-cols-[80px_1fr] border-b bg-muted/50 px-3 py-2 text-xs font-semibold text-muted-foreground">
              <span>{format === "msgstring" ? "Linha" : "ID"}</span>
              <span>Texto</span>
            </div>
            <div className="divide-y">
              {visible.map((row) => (
                <div key={row.index} className="grid grid-cols-[80px_1fr] items-center">
                  {format === "msgstring" ? (
                    <span className="px-3 font-mono text-xs text-muted-foreground">{row.index}</span>
                  ) : (
                    <Input
                      value={row.id}
                      onChange={(e) => update(row.index, { id: e.target.value })}
                      className="h-9 rounded-none border-0 font-mono text-xs focus-visible:ring-1 focus-visible:ring-inset"
                    />
                  )}
                  <Input
                    value={row.text}
                    onChange={(e) => update(row.index, { text: e.target.value.replace(/#/g, "") })}
                    className="h-9 rounded-none border-0 text-sm focus-visible:ring-1 focus-visible:ring-inset"
                  />
                </div>
              ))}
              {visible.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">Nada encontrado.</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {filtered.length} {filtered.length === 1 ? "linha" : "linhas"}
              {query && ` (de ${rows.length})`}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="h-8 w-8" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span>
                Página {safePage + 1} de {pages}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={safePage >= pages - 1}
                onClick={() => setPage(safePage + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
