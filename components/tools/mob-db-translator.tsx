"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Download, FileUp, Loader2 } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"

// Define a type for the window with jsyaml
declare global {
  interface Window {
    jsyaml: any
  }
}

interface MobData {
  Id: number
  AegisName: string
  Name: string
  [key: string]: any
}

export function MobDbTranslator() {
  const { toast } = useToast()
  const [yamlContent, setYamlContent] = useState<string>("")
  const [translatedYaml, setTranslatedYaml] = useState<string>("")
  const [fileName, setFileName] = useState<string>("")
  const [apiKey, setApiKey] = useState<string>("")
  const [language, setLanguage] = useState<string>("pt")
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [progress, setProgress] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<boolean>(false)
  const [logs, setLogs] = useState<string[]>([])
  const [yamlLoaded, setYamlLoaded] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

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

  useEffect(() => {
    // Carregar a chave da API do localStorage se disponível
    const savedApiKey = localStorage.getItem("divinePrideApiKey")
    if (savedApiKey) {
      setApiKey(savedApiKey)
    }
  }, [])

  const addLog = (message: string) => {
    setLogs((prev) => [...prev, message])
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null)
    setSuccess(false)
    setLogs([])
    setTranslatedYaml("")

    const file = event.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      setYamlContent(content)
      addLog(`Arquivo carregado: ${file.name}`)
    }
    reader.readAsText(file)
  }

  const translateNames = async () => {
    if (!yamlContent) {
      setError("Por favor, carregue um arquivo YAML primeiro.")
      return
    }

    if (!apiKey) {
      setError("Por favor, insira sua chave da API Divine Pride.")
      return
    }

    if (!yamlLoaded) {
      setError("O parser YAML ainda não foi carregado. Por favor, aguarde.")
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(false)
    setProgress(0)
    setLogs([])

    try {
      // Salvar a chave da API no localStorage
      localStorage.setItem("divinePrideApiKey", apiKey)

      addLog("Analisando o arquivo YAML...")
      // Use the global jsyaml object loaded from CDN
      const data = window.jsyaml.load(yamlContent)

      // Verificar se o arquivo tem a estrutura esperada
      if (!data || (!Array.isArray(data) && !data.Body)) {
        throw new Error("Formato de arquivo inválido. Esperava um array em Body.")
      }

      // Determinar onde estão os monstros (array direto ou dentro de Body)
      const monsters = Array.isArray(data) ? data : data.Body

      if (!monsters || !Array.isArray(monsters)) {
        throw new Error("Não foi possível encontrar a lista de monstros no arquivo.")
      }

      addLog(`Encontrados ${monsters.length} monstros para traduzir.`)

      const totalMonsters = monsters.length
      let translatedCount = 0
      let successCount = 0

      for (const monster of monsters) {
        if (monster && monster.Id) {
          try {
            addLog(`Traduzindo: ${monster.Name} (ID: ${monster.Id})...`)

            const response = await fetch(
              `https://www.divine-pride.net/api/database/Monster/${monster.Id}?apiKey=${apiKey}`,
              {
                headers: {
                  "Accept-Language": language,
                },
              },
            )

            if (!response.ok) {
              if (response.status === 429) {
                addLog(`⚠️ Limite de requisições atingido para o monstro ID ${monster.Id}. Pulando...`)
              } else {
                addLog(`⚠️ Erro ao buscar dados para o monstro ID ${monster.Id}: ${response.statusText}. Pulando...`)
              }
              continue
            }

            const monsterData = await response.json()

            if (monsterData && monsterData.name) {
              const translatedName = monsterData.name
              if (translatedName && translatedName !== monster.Name) {
                monster.Name = translatedName
                addLog(`✅ Traduzido: "${monster.Name}" → "${translatedName}"`)
                successCount++
              } else {
                addLog(`ℹ️ Sem tradução disponível para: ${monster.Name}`)
              }
            }
          } catch (err) {
            addLog(
              `⚠️ Erro ao processar o monstro ID ${monster.Id}: ${err instanceof Error ? err.message : String(err)}`,
            )
          }
        }

        translatedCount++
        setProgress(Math.round((translatedCount / totalMonsters) * 100))

        // Adicionar um pequeno atraso para evitar sobrecarregar a API
        await new Promise((resolve) => setTimeout(resolve, 300))
      }

      // Converter de volta para YAML
      addLog("Convertendo dados traduzidos de volta para YAML...")
      const newYamlContent = window.jsyaml.dump(data, { indent: 2 })
      setTranslatedYaml(newYamlContent)

      setSuccess(true)
      toast({
        title: "Sucesso",
        description: `Tradução concluída! ${successCount} de ${monsters.length} monstros traduzidos com sucesso.`,
      })
      addLog("✅ Tradução concluída com sucesso!")
    } catch (err) {
      setError(`Erro ao traduzir: ${err instanceof Error ? err.message : String(err)}`)
      toast({
        title: "Erro na tradução",
        description: `${err instanceof Error ? err.message : String(err)}`,
        variant: "destructive",
      })
      addLog(`❌ ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setIsLoading(false)
    }
  }

  const downloadFile = () => {
    if (!translatedYaml) {
      setError("Não há conteúdo traduzido para baixar.")
      toast({
        title: "Erro",
        description: "Por favor, traduza o arquivo antes de baixar.",
        variant: "destructive",
      })
      return
    }

    try {
      const blob = new Blob([translatedYaml], { type: "application/x-yaml" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")

      const outputFileName = fileName ? fileName.replace(/\.yml|\.yaml/, `-${language}.yml`) : `mob_db-${language}.yml`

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
        variant: "destructive",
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

      <Card className="bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-700">
        <CardHeader>
          <CardTitle>Tradutor de Mob DB</CardTitle>
          <CardDescription>
            Traduza os nomes dos monstros em arquivos YAML do rAthena usando a API do Divine Pride.
          </CardDescription>
        </CardHeader>
        <CardContent>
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
                <Button onClick={() => fileInputRef.current?.click()} variant="outline">
                  <FileUp className="mr-2 h-4 w-4" />
                  Selecionar
                </Button>
              </div>
              {fileName && <p className="text-sm text-muted-foreground">Arquivo selecionado: {fileName}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="api-key-input">Chave da API do Divine Pride</Label>
              <Input
                id="api-key-input"
                type="password"
                placeholder="Sua chave de API"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Obtenha sua chave em:{" "}
                <a
                  href="https://www.divine-pride.net/api/register"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  divine-pride.net/api/register
                </a>
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language-select">Idioma para tradução</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger id="language-select">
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

      {yamlContent && (
        <Card className="bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-700">
          <CardContent className="pt-6">
            <Label htmlFor="yaml-editor">Conteúdo YAML Original</Label>
            <Textarea
              id="yaml-editor"
              placeholder="Conteúdo do arquivo YAML será exibido aqui..."
              value={yamlContent}
              readOnly
              className="h-32 font-mono text-sm bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700"
            />
          </CardContent>
        </Card>
      )}

      {isLoading && (
        <Card className="bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-700">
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

      {translatedYaml && (
        <Card className="bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-700">
          <CardContent className="pt-6">
            <Label htmlFor="translated-yaml-editor">Conteúdo YAML Traduzido</Label>
            <Textarea
              id="translated-yaml-editor"
              placeholder="Conteúdo traduzido será exibido aqui..."
              value={translatedYaml}
              readOnly
              className="h-32 font-mono text-sm bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700"
            />
          </CardContent>
        </Card>
      )}

      <Card className="bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-700">
        <CardContent className="pt-6">
          <h3 className="text-lg font-medium mb-4">Logs</h3>
          <div className="bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-md p-3 h-32 overflow-y-auto font-mono text-xs text-gray-800 dark:text-gray-200">
            {logs.length > 0 ? (
              logs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))
            ) : (
              <div className="text-gray-500 dark:text-gray-400">Nenhum log ainda.</div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center gap-2">
        <Button onClick={translateNames} disabled={isLoading || !yamlLoaded || !yamlContent || !apiKey}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Traduzindo...
            </>
          ) : (
            "Traduzir Nomes"
          )}
        </Button>
        <Button variant="outline" onClick={downloadFile} disabled={isLoading || !translatedYaml}>
          <Download className="h-4 w-4 mr-2" /> Baixar Arquivo Traduzido
        </Button>
      </div>

      <Alert className="bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800">
        <AlertDescription className="text-amber-800 dark:text-amber-300">
          Esta ferramenta traduz os nomes dos monstros em arquivos mob_db.yml usando a API do Divine Pride.
          Certifique-se de ter uma chave de API válida para usar esta funcionalidade.
        </AlertDescription>
      </Alert>
    </div>
  )
}
