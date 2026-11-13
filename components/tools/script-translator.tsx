"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { applyScriptTranslations, collectScriptTexts } from "@/lib/script-translate"
import { downloadEncoded } from "@/lib/encoding"
import { TRANSLATE_LANGUAGES, translateTexts } from "@/lib/translate-client"
import { ArrowRightLeft, Copy, FileDown, Languages, Loader2, Square, Upload } from "lucide-react"
import type React from "react"
import { useMemo, useRef, useState } from "react"

export function ScriptTranslator() {
  const { toast } = useToast()
  const [inputScript, setInputScript] = useState("")
  const [outputScript, setOutputScript] = useState("")
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [sourceLang, setSourceLang] = useState("auto")
  const [targetLang, setTargetLang] = useState("pt")
  const [fileName, setFileName] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const textCount = useMemo(() => new Set(collectScriptTexts(inputScript)).size, [inputScript])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setInputScript(String(reader.result || ""))
      setFileName(file.name)
      setOutputScript("")
    }
    reader.readAsText(file, "utf-8")
  }

  const translateScript = async () => {
    const texts = collectScriptTexts(inputScript)
    if (!texts.length) {
      toast({
        title: "Nada para traduzir",
        description: "Não encontrei falas (mes, select, menu, dispbottom, announce...) no script.",
        variant: "destructive",
      })
      return
    }

    const controller = new AbortController()
    abortRef.current = controller
    setRunning(true)
    setProgress({ done: 0, total: 0 })

    try {
      const map = await translateTexts(texts, {
        source: sourceLang,
        target: targetLang,
        signal: controller.signal,
        onProgress: (done, total) => setProgress({ done, total }),
      })
      const { script, changed } = applyScriptTranslations(inputScript, map)
      setOutputScript(script)
      toast({ title: "Tradução concluída", description: `${changed} textos traduzidos.` })
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") {
        toast({
          title: "Erro na tradução",
          description: error instanceof Error ? error.message : "Tente novamente em instantes.",
          variant: "destructive",
        })
      }
    } finally {
      setRunning(false)
      abortRef.current = null
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(outputScript)
    toast({ title: "Copiado!", description: "Script traduzido copiado para a área de transferência." })
  }

  const downloadScript = () => {
    const name = fileName
      ? fileName.replace(/(\.[^/.]+)?$/, (ext) => `_${targetLang}${ext || ".txt"}`)
      : `script_${targetLang}.txt`
    // Idiomas latinos em ANSI (o que o rAthena/cliente esperam); os demais em UTF-8
    const latin = ["pt", "es", "en", "fr", "de", "id"].includes(targetLang)
    downloadEncoded(outputScript, name, latin ? "windows-1252" : "utf-8")
  }

  const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <div className="space-y-2">
          <Label>Idioma de entrada</Label>
          <Select value={sourceLang} onValueChange={setSourceLang} disabled={running}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">Detectar automaticamente</SelectItem>
              {TRANSLATE_LANGUAGES.map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <ArrowRightLeft className="mx-auto mb-3 hidden h-4 w-4 text-muted-foreground sm:block" />
        <div className="space-y-2">
          <Label>Idioma de saída</Label>
          <Select value={targetLang} onValueChange={setTargetLang} disabled={running}>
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
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <div className="flex h-9 items-center justify-between">
            <Label htmlFor="input-script">Script original</Label>
            <input
              type="file"
              accept=".txt,.npc,.conf,.c"
              onChange={handleFileChange}
              className="hidden"
              ref={fileInputRef}
            />
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={running}>
              <Upload className="h-4 w-4" /> {fileName || "Abrir arquivo"}
            </Button>
          </div>
          <Textarea
            id="input-script"
            value={inputScript}
            onChange={(e) => {
              setInputScript(e.target.value)
              setOutputScript("")
            }}
            placeholder={'Cole seu script aqui...\n\nmes "[NPC]";\nmes "Hello, adventurer!";'}
            className="h-[38vh] font-mono text-xs"
            spellCheck={false}
          />
          <p className="text-xs text-muted-foreground">
            {textCount} {textCount === 1 ? "texto" : "textos"} de diálogo encontrados. Só falas e opções são traduzidas;
            nomes de mapa, variáveis, cores (^FF0000) e comandos ficam intactos.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex h-9 items-center justify-between">
            <Label htmlFor="output-script">Script traduzido</Label>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={copyToClipboard} disabled={!outputScript}>
                <Copy className="h-4 w-4" /> Copiar
              </Button>
              <Button variant="outline" size="sm" onClick={downloadScript} disabled={!outputScript}>
                <FileDown className="h-4 w-4" /> Baixar
              </Button>
            </div>
          </div>
          <Textarea
            id="output-script"
            value={outputScript}
            readOnly
            placeholder="O script traduzido aparecerá aqui..."
            className="h-[38vh] font-mono text-xs"
            spellCheck={false}
          />
        </div>
      </div>

      {running && (
        <div className="space-y-2">
          <Progress value={pct} className="h-2" />
          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> {progress.done} de {progress.total} textos ({pct}%)
          </p>
        </div>
      )}

      <div className="flex justify-center">
        {running ? (
          <Button variant="destructive" onClick={() => abortRef.current?.abort()}>
            <Square className="h-4 w-4" /> Cancelar
          </Button>
        ) : (
          <Button onClick={translateScript} disabled={!textCount}>
            <Languages className="h-4 w-4" /> Traduzir script
          </Button>
        )}
      </div>
    </div>
  )
}
