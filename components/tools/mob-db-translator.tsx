"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Upload, Download, AlertCircle } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"

// Define a type for the window with jsyaml
declare global {
  interface Window {
    jsyaml: any
  }
}

export function MobDbTranslator() {
  const { toast } = useToast()
  const [yamlContent, setYamlContent] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [language, setLanguage] = useState("pt")
  const [translatedYaml, setTranslatedYaml] = useState("")
  const [isTranslating, setIsTranslating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [originalFileName, setOriginalFileName] = useState("")
  const [logs, setLogs] = useState<string[]>([])
  const [yamlLoaded, setYamlLoaded] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)

  // Load js-yaml from CDN
  useEffect(() => {
    const script = document.createElement("script")
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/js-yaml/4.1.0/js-yaml.min.js"
    script.async = true
    script.id = "js-yaml-script"

    script.onload = () => {
      setYamlLoaded(true)
      addLog("YAML parser carregado com sucesso")
    }
    script.onerror = () => {
      toast({
        title: "Erro",
        description: "Não foi possível carregar o parser YAML. Verifique sua conexão.",
        variant: "destructive",
      })
      addLog("Erro ao carregar o parser YAML")
    }
    document.body.appendChild(script)

    return () => {
      const existingScript = document.getElementById("js-yaml-script")
      if (existingScript) {
        document.body.removeChild(existingScript)
      }
    }
  }, [])

  const addLog = (message: string) => {
    setLogs((prev) => [...prev, message])
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      addLog(`Arquivo selecionado: ${e.target.files[0].name}`)
    }
  }

  const processFile = () => {
    if (!file) {
      toast({
        title: "Erro",
        description: "Por favor, selecione um arquivo YAML primeiro.",
        variant: "destructive",
      })
      return
    }

    if (!yamlLoaded) {
      toast({
        title: "Erro",
        description: "O parser YAML ainda não foi carregado. Por favor, aguarde.",
        variant: "destructive",
      })
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        // @ts-ignore - js-yaml is loaded dynamically
        const parsedData = window.jsyaml.load(content)
        setYamlContent(content)
        addLog(`Arquivo carregado com sucesso: ${file.name}`)
      } catch (error) {
        toast({
          title: "Erro ao processar o arquivo YAML",
          description: "Ocorreu um erro ao ler o arquivo.",
          variant: "destructive",
        })
        addLog(`Erro ao processar o arquivo: ${error}`)
      }
    }
    reader.readAsText(file)
  }

  const fetchMonsterName = async (monsterId: string, apiKey: string, language = "en") => {
    try {
      const response = await fetch(`https://divine-pride.net/api/database/Monster/${monsterId}?apiKey=${apiKey}`, {
        headers: {
          "Accept-Language": language,
        },
      })

      if (!response.ok) {
        addLog(`Erro ao buscar monstro ID ${monsterId}: ${response.status}`)
        return null
      }

      const data = await response.json()
      return data.name || null
    } catch (error) {
      addLog(`Erro ao acessar API Divine Pride para ID ${monsterId}: ${error}`)
      return null
    }
  }

  const translateNames = async () => {
    if (!apiKey) {
      toast({
        title: "Erro",
        description: "Por favor, insira a chave da API do Divine Pride.",
        variant: "destructive",
      })
      addLog("Erro: Chave da API não fornecida")
      return
    }

    if (!yamlContent) {
      toast({
        title: "Erro",
        description: "Por favor, carregue um arquivo YAML primeiro.",
        variant: "destructive",
      })
      addLog("Erro: Nenhum arquivo carregado")
      return
    }

    setIsTranslating(true)
    setProgress(0)
    addLog(`Iniciando tradução para ${language}...`)

    try {
      // Use the global jsyaml object loaded from CDN
      const parsedData = window.jsyaml.load(yamlContent)

      // Verificar se o arquivo tem a estrutura esperada
      if (!parsedData || (!Array.isArray(parsedData) && !parsedData.Body)) {
        toast({
          title: "Erro",
          description: "O arquivo YAML não contém uma lista de monstros válida.",
          variant: "destructive",
        })
        addLog("Erro: Estrutura de arquivo inválida")
        setIsTranslating(false)
        return
      }

      // Determinar onde estão os monstros (array direto ou dentro de Body)
      const monsters = Array.isArray(parsedData) ? parsedData : parsedData.Body

      if (!monsters || !Array.isArray(monsters)) {
        toast({
          title: "Erro",
          description: "Não foi possível encontrar a lista de monstros no arquivo.",
          variant: "destructive",
        })
        addLog("Erro: Lista de monstros não encontrada")
        setIsTranslating(false)
        return
      }

      const totalMonsters = monsters.length
      let translatedCount = 0
      addLog(`Total de monstros encontrados: ${totalMonsters}`)
      let successCount = 0

      for (const monster of monsters) {
        if (monster && monster.Id) {
          try {
            const translatedName = await fetchMonsterName(String(monster.Id), apiKey, language)
            if (translatedName) {
              monster.Name = translatedName
              addLog(`ID ${monster.Id}: Nome traduzido para "${translatedName}"`)
              successCount++
            } else {
              addLog(`ID ${monster.Id}: Nome não encontrado, mantendo original`)
            }
          } catch (apiError) {
            addLog(`Erro ao traduzir monstro ID ${monster.Id}: ${apiError}`)
          }
        }
        translatedCount++
        setProgress(Math.round((translatedCount / totalMonsters) * 100))

        // Add a small delay between requests to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 300))
      }

      const translatedYamlContent = window.jsyaml.dump(parsedData, { indent: 2 })
      setTranslatedYaml(translatedYamlContent)

      toast({
        title: "Sucesso",
        description: `Tradução concluída! ${successCount} de ${monsters.length} monstros traduzidos com sucesso.`,
      })
      addLog("Tradução concluída com sucesso")
    } catch (error) {
      toast({
        title: "Erro na tradução",
        description: `Ocorreu um erro ao traduzir os nomes dos monstros: ${error instanceof Error ? error.message : String(error)}`,
        variant: "destructive",
      })
      addLog(`Erro durante a tradução: ${error}`)
    } finally {
      setIsTranslating(false)
    }
  }

  const downloadFile = () => {
    if (!yamlContent) {
      toast({
        title: "Erro",
        description: "Por favor, traduza o arquivo antes de baixar.",
        variant: "destructive",
      })
      return
    }

    try {
      const blob = new Blob([yamlContent], { type: "application/x-yaml" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")

      const outputFileName = file ? file.name.replace(/\.yml|\.yaml/, `-${language}.yml`) : `mob_db-${language}.yml`

      link.href = url
      link.download = outputFileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast({
        title: "Download iniciado",
        description: `Arquivo "${outputFileName}" está sendo baixado.`,
      })
      addLog(`Arquivo ${outputFileName} gerado para download`)
    } catch (error) {
      toast({
        title: "Erro ao baixar o arquivo",
        description: `Erro ao baixar o arquivo: ${error instanceof Error ? error.message : String(error)}`,
      })
      addLog(`Erro ao baixar o arquivo: ${error}`)
    }
  }

  return (
    <div className="space-y-6">
      {!yamlLoaded && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Carregando biblioteca YAML... Por favor, aguarde.</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="file-input">Carregue o mob_db.yml:</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="file-input"
                  ref={fileInputRef}
                  type="file"
                  accept=".yml,.yaml"
                  onChange={handleFileChange}
                  className="flex-1"
                />
                <Button onClick={processFile} disabled={!file || !yamlLoaded}>
                  <Upload className="mr-2 h-4 w-4" />
                  Carregar
                </Button>
                {originalFileName && (
                  <p className="text-sm text-muted-foreground mt-2">Arquivo selecionado: {originalFileName}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="api-key-input">Chave da API do Divine Pride</Label>
              <Input
                id="api-key-input"
                type="text"
                placeholder="Sua chave de API"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Obtenha sua chave em:{" "}
                <a
                  href="https://www.divine-pride.net/forum/index.php?/register/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  https://www.divine-pride.net/forum/index.php?/register/
                </a>
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language-select">Idioma para tradução</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger id="language">
                  <SelectValue placeholder="Selecione um idioma" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt">Português</SelectItem>
                  <SelectItem value="en">Inglês</SelectItem>
                  <SelectItem value="ko-KR">Coreano</SelectItem>
                  <SelectItem value="es">Espanhol</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="pt-6">
          <Label htmlFor="yaml-editor">Conteúdo YAML</Label>
          <Textarea
            id="yaml-editor"
            placeholder="Conteúdo do arquivo YAML será exibido aqui..."
            value={yamlContent}
            readOnly
            className="h-64 font-mono text-sm"
          />
        </CardContent>
      </Card>

      {isTranslating && (
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            <h3 className="text-lg font-medium mb-4">Progresso da Tradução</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span>Traduzindo nomes...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium mb-4">Logs</h3>
          <div className="bg-card p-3 rounded-md h-32 overflow-y-auto font-mono text-xs">
            {logs.length > 0 ? (
              logs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))
            ) : (
              <div className="text-muted-foreground">Nenhum log ainda.</div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center gap-2">
        <Button onClick={translateNames} disabled={isTranslating || !yamlLoaded}>
          Traduzir Nomes
        </Button>
        <Button variant="outline" onClick={downloadFile} disabled={isTranslating || !yamlContent}>
          <Download className="h-4 w-4 mr-2" /> Baixar Arquivo Modificado
        </Button>
      </div>

      <Alert className="bg-amber-950/30 border-amber-800">
        <AlertDescription>
          Esta ferramenta traduz os nomes dos monstros em arquivos mob_db.yml usando a API do Divine Pride.
          Certifique-se de ter uma chave de API válida para usar esta funcionalidade.
        </AlertDescription>
      </Alert>
    </div>
  )
}
