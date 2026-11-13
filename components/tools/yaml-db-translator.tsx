"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import {
  TRANSLATE_LANGUAGES,
  applyYamlNames,
  downloadText,
  extractYamlNames,
  fetchDivinePrideNames,
  translateTexts,
  type YamlNameEntry,
} from "@/lib/translate-client"
import { Copy, Download, FileText, Info, Languages, Loader2, Square, Upload } from "lucide-react"
import type React from "react"
import { useMemo, useRef, useState } from "react"

interface Props {
  kind: "Item" | "Monster"
  /** Nome do arquivo esperado, ex.: item_db.yml */
  expectedFile: string
  /** Campos que podem ser traduzidos; o primeiro vem marcado. */
  fields: { key: string; label: string; defaultOn: boolean }[]
}

type Source = "google" | "divine-pride"

export function YamlDbTranslator({ kind, expectedFile, fields }: Props) {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const [input, setInput] = useState("")
  const [fileName, setFileName] = useState("")
  const [output, setOutput] = useState("")
  const [source, setSource] = useState<Source>("google")
  const [target, setTarget] = useState("pt")
  const [dpLang, setDpLang] = useState<"en" | "ko">("en")
  const [apiKey, setApiKey] = useState("")
  const [enabledFields, setEnabledFields] = useState<string[]>(fields.filter((f) => f.defaultOn).map((f) => f.key))
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [logs, setLogs] = useState<string[]>([])

  const noun = kind === "Item" ? "itens" : "monstros"

  const parsed = useMemo(() => (input ? extractYamlNames(input, enabledFields) : null), [input, enabledFields])
  const entryCount = useMemo(() => (parsed ? new Set(parsed.entries.map((e) => e.id)).size : 0), [parsed])

  const log = (msg: string) => setLogs((prev) => [...prev.slice(-199), msg])

  const loadFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      setInput(String(reader.result || ""))
      setFileName(file.name)
      setOutput("")
      setLogs([`Arquivo carregado: ${file.name}`])
    }
    reader.onerror = () => toast({ title: "Erro", description: "Não foi possível ler o arquivo.", variant: "destructive" })
    reader.readAsText(file, "utf-8")
  }

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) loadFile(file)
    e.target.value = ""
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) loadFile(file)
  }

  const run = async () => {
    if (!parsed || parsed.entries.length === 0) {
      toast({
        title: "Nada para traduzir",
        description: `Não encontrei entradas "- Id:" com ${enabledFields.join("/")} no arquivo.`,
        variant: "destructive",
      })
      return
    }

    const controller = new AbortController()
    abortRef.current = controller
    setRunning(true)
    setOutput("")
    setLogs([])

    try {
      let newValue: (e: YamlNameEntry) => string | undefined

      if (source === "google") {
        log(`Traduzindo ${parsed.entries.length} nomes para ${TRANSLATE_LANGUAGES.find((l) => l.value === target)?.label}...`)
        const map = await translateTexts(
          parsed.entries.map((e) => e.value),
          {
            target,
            signal: controller.signal,
            onProgress: (done, total) => setProgress({ done, total }),
          },
        )
        newValue = (e) => map.get(e.value)
      } else {
        const ids = parsed.entries.map((e) => e.id)
        const unique = new Set(ids).size
        log(`Buscando ${unique} nomes no Divine Pride (1 por segundo, para não ser bloqueado)...`)
        if (unique > 300) log(`Aviso: são muitos ${noun}, isso pode levar uns ${Math.ceil(unique / 60)} minutos.`)
        const map = await fetchDivinePrideNames(ids, {
          kind,
          language: dpLang,
          apiKey: apiKey.trim() || undefined,
          signal: controller.signal,
          onLog: log,
          onProgress: (done, total) => setProgress({ done, total }),
        })
        // O Divine Pride só tem nome "oficial" para o campo Name.
        newValue = (e) => (e.field === "Name" ? map.get(e.id) : undefined)
      }

      const result = applyYamlNames(parsed.lines, parsed.entries, newValue)
      const changed = parsed.entries.filter((e) => {
        const v = newValue(e)
        return v !== undefined && v !== e.value
      }).length

      setOutput(result)
      log(`Pronto! ${changed} de ${parsed.entries.length} nomes alterados.`)
      toast({ title: "Tradução concluída", description: `${changed} nomes traduzidos.` })
    } catch (error) {
      if ((error as Error)?.name === "AbortError") {
        log("Tradução cancelada.")
      } else {
        const msg = error instanceof Error ? error.message : String(error)
        log(`Erro: ${msg}`)
        toast({ title: "Erro na tradução", description: msg, variant: "destructive" })
      }
    } finally {
      setRunning(false)
      abortRef.current = null
    }
  }

  const outName = () => {
    const base = fileName ? fileName.replace(/\.(ya?ml)$/i, "") : expectedFile.replace(/\.yml$/, "")
    const suffix = source === "google" ? target : dpLang
    return `${base}_${suffix}.yml`
  }

  const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0

  return (
    <div className="space-y-5">
      {/* Arquivo */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/30 p-6 text-center"
      >
        <input ref={fileInputRef} type="file" accept=".yml,.yaml,.txt" className="hidden" onChange={handleFile} />
        {fileName ? (
          <div className="flex items-center gap-2 text-sm">
            <FileText className="h-4 w-4 text-primary" />
            <span className="font-medium">{fileName}</span>
            <span className="text-muted-foreground">
              · {entryCount} {noun} encontrados
            </span>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Arraste o seu <code className="rounded bg-muted px-1">{expectedFile}</code> aqui, selecione o arquivo ou cole o
            conteúdo abaixo.
          </p>
        )}
        <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={running}>
          <Upload className="h-4 w-4" /> {fileName ? "Trocar arquivo" : "Selecionar arquivo"}
        </Button>
      </div>

      {!fileName && (
        <Textarea
          placeholder={`Ou cole aqui o conteúdo do ${expectedFile}...`}
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setOutput("")
          }}
          className="h-32 font-mono text-xs"
        />
      )}

      {/* Opções */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Fonte da tradução</Label>
          <Select value={source} onValueChange={(v) => setSource(v as Source)} disabled={running}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="google">Tradução automática (rápida)</SelectItem>
              <SelectItem value="divine-pride">Nomes oficiais do Divine Pride</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Idioma</Label>
          {source === "google" ? (
            <Select value={target} onValueChange={setTarget} disabled={running}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TRANSLATE_LANGUAGES.map((l) => (
                  <SelectItem key={l.value} value={l.value}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Select value={dpLang} onValueChange={(v) => setDpLang(v as "en" | "ko")} disabled={running}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">Inglês (iRO)</SelectItem>
                <SelectItem value="ko">Coreano (kRO)</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {fields.length > 1 && source === "google" && (
        <div className="flex flex-wrap gap-4">
          {fields.map((f) => (
            <label key={f.key} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={enabledFields.includes(f.key)}
                disabled={running}
                onCheckedChange={(c) =>
                  setEnabledFields((prev) => (c ? [...prev, f.key] : prev.filter((k) => k !== f.key)))
                }
              />
              Traduzir <code className="rounded bg-muted px-1 text-xs">{f.key}</code> {f.label && `(${f.label})`}
            </label>
          ))}
        </div>
      )}

      {source === "divine-pride" && (
        <div className="space-y-3">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-xs">
              O Divine Pride só tem nomes em <strong>inglês e coreano</strong> e libera cerca de 1 consulta por segundo, então
              arquivos grandes demoram. Para português ou espanhol, use a tradução automática.
            </AlertDescription>
          </Alert>
          <div className="space-y-2">
            <Label htmlFor={`dp-key-${kind}`}>Sua chave do Divine Pride (opcional)</Label>
            <Input
              id={`dp-key-${kind}`}
              type="password"
              autoComplete="off"
              placeholder="Deixe vazio para usar a chave do site"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              disabled={running}
            />
          </div>
        </div>
      )}

      {/* Ações */}
      <div className="flex flex-col gap-2 sm:flex-row">
        {running ? (
          <Button variant="destructive" className="flex-1" onClick={() => abortRef.current?.abort()}>
            <Square className="h-4 w-4" /> Cancelar
          </Button>
        ) : (
          <Button className="flex-1" onClick={run} disabled={!input.trim() || enabledFields.length === 0}>
            <Languages className="h-4 w-4" /> Traduzir {entryCount ? `${entryCount} ${noun}` : "nomes"}
          </Button>
        )}
      </div>

      {running && (
        <div className="space-y-2">
          <Progress value={pct} className="h-2" />
          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {progress.done} de {progress.total} ({pct}%)
          </p>
        </div>
      )}

      {output && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Resultado</Label>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(output)
                  toast({ title: "Copiado!" })
                }}
              >
                <Copy className="h-4 w-4" /> Copiar
              </Button>
              <Button size="sm" onClick={() => downloadText(output, outName(), "application/x-yaml")}>
                <Download className="h-4 w-4" /> Baixar {outName()}
              </Button>
            </div>
          </div>
          <Textarea value={output} readOnly className="h-64 font-mono text-xs" />
        </div>
      )}

      {logs.length > 0 && (
        <div className="max-h-32 overflow-y-auto rounded-md border bg-muted/40 p-2 font-mono text-[11px] text-muted-foreground">
          {logs.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
      )}
    </div>
  )
}
