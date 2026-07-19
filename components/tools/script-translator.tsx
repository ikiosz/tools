"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Copy, FileDown, Loader2, Upload } from "@/lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"

interface TranslationCache {
  [key: string]: string
}

export function ScriptTranslator() {
  const { toast } = useToast()
  const [inputScript, setInputScript] = useState("")
  const [outputScript, setOutputScript] = useState("")
  const [isTranslating, setIsTranslating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [sourceLang, setSourceLang] = useState("en")
  const [targetLang, setTargetLang] = useState("pt")
  const [fileToTranslate, setFileToTranslate] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]
      setFileToTranslate(file)

      const reader = new FileReader()
      reader.onload = (event) => {
        if (event.target?.result) {
          setInputScript(event.target.result as string)
        }
      }
      reader.readAsText(file)
    }
  }

  const translateScript = async () => {
    if (!inputScript.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, insira um script para traduzir.",
        variant: "destructive",
      })
      return
    }

    setIsTranslating(true)
    setProgress(0)

    try {
      const lines = inputScript.split("\n")
      let translatedText = ""
      const totalLines = lines.length

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i]
        const translatedLine = await translateLine(line, sourceLang, targetLang)
        translatedText += translatedLine + "\n"
        setProgress(Math.round(((i + 1) / totalLines) * 100))
      }

      setOutputScript(translatedText)

      toast({
        title: "Tradução concluída",
        description: "O script foi traduzido com sucesso.",
      })
    } catch (error) {
      console.error("Erro na tradução:", error)
      toast({
        title: "Erro na tradução",
        description: "Ocorreu um erro ao traduzir o script. Tente novamente mais tarde.",
        variant: "destructive",
      })
    } finally {
      setIsTranslating(false)
    }
  }

  const translateLine = async (line: string, sourceLang: string, targetLang: string): Promise<string> => {
    // Traduzir apenas argumentos de comandos de diálogo, deixando nomes de mapa/label
    // (ex.: warp "prontera") e outras strings intactas.
    const dialogCommandRegex = /\b(mes|menu|select|dispbottom|announce)\b/i
    if (!dialogCommandRegex.test(line)) {
      return line
    }

    const regex = /"(.*?)"/g
    let translatedLine = line
    const matches = [...line.matchAll(regex)]

    for (let i = 0; i < matches.length; i++) {
      const textInsideQuotes = matches[i][1]
      if (!textInsideQuotes.trim()) continue
      const translatedSpeech = await translateSpeech(textInsideQuotes.trim(), sourceLang, targetLang)
      translatedLine = translatedLine.replace(`"${textInsideQuotes}"`, `"${translatedSpeech}"`)
    }

    return translatedLine
  }

  const translateSpeech = async (text: string, sourceLang: string, targetLang: string): Promise<string> => {
    const apiUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURI(
      text,
    )}`

    try {
      const response = await fetch(apiUrl)
      const data = await response.json()
      return data[0][0][0]
    } catch (error) {
      console.error("Erro ao traduzir texto:", error)
      return text // Retorna o texto original em caso de erro
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(outputScript)
    toast({
      title: "Copiado!",
      description: "Script traduzido copiado para a área de transferência.",
    })
  }

  const downloadScript = () => {
    const element = document.createElement("a")
    const file = new Blob([outputScript], { type: "text/plain" })
    element.href = URL.createObjectURL(file)
    const fileName = fileToTranslate
      ? fileToTranslate.name.replace(/\.[^/.]+$/, "") + "_traduzido.txt"
      : "script_traduzido.txt"
    element.download = fileName
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="space-y-6">
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="file-input">Carregar script:</Label>
              <Input
                type="file"
                id="file-input"
                accept=".txt,.npc,.conf"
                onChange={handleFileChange}
                className="hidden"
                ref={fileInputRef}
              />
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full">
                <Upload className="h-4 w-4 mr-2" /> Selecionar Arquivo
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sourceLang">Idioma de Entrada</Label>
                <Select value={sourceLang} onValueChange={setSourceLang}>
                  <SelectTrigger id="sourceLang">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">Inglês</SelectItem>
                    <SelectItem value="pt">Português</SelectItem>
                    <SelectItem value="ko">Coreano</SelectItem>
                    <SelectItem value="zh">Chinês</SelectItem>
                    <SelectItem value="es">Espanhol</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="targetLang">Idioma de Saída</Label>
                <Select value={targetLang} onValueChange={setTargetLang}>
                  <SelectTrigger id="targetLang">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pt">Português</SelectItem>
                    <SelectItem value="en">Inglês</SelectItem>
                    <SelectItem value="es">Espanhol</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            <Label htmlFor="input-script">Script Original</Label>
            <Textarea
              id="input-script"
              value={inputScript}
              onChange={(e) => setInputScript(e.target.value)}
              placeholder="Cole seu script aqui..."
              className="h-[40vh] font-mono text-sm"
            />
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <Label htmlFor="output-script">Script Traduzido</Label>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyToClipboard} disabled={!outputScript}>
                  <Copy className="h-4 w-4 mr-1" /> Copiar
                </Button>
                <Button variant="outline" size="sm" onClick={downloadScript} disabled={!outputScript}>
                  <FileDown className="h-4 w-4 mr-1" /> Baixar
                </Button>
              </div>
            </div>
            <Textarea
              id="output-script"
              value={outputScript}
              readOnly
              placeholder="O script traduzido aparecerá aqui..."
              className="h-[40vh] font-mono text-sm mt-2"
            />
          </CardContent>
        </Card>
      </div>

      {isTranslating && (
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            <h3 className="text-lg font-medium mb-4">Progresso da Tradução</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span>Traduzindo linhas...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-center">
        <Button onClick={translateScript} disabled={isTranslating}>
          {isTranslating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Traduzindo...
            </>
          ) : (
            "Traduzir Script"
          )}
        </Button>
      </div>
    </div>
  )
}
