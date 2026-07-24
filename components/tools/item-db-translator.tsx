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
import { DEFAULT_DIVINE_PRIDE_API_KEY } from "@/lib/divine-pride-api"

// Constants for API URLs with CORS proxies
// Prefixos dos proxies CORS. A URL de destino completa (path + apiKey) deve ser
// montada primeiro e então codificada inteira com encodeURIComponent.
const PRIMARY_PROXY = "https://corsproxy.io/?"
const FALLBACK_PROXY = "https://api.allorigins.win/raw?url="
const DIVINE_PRIDE_API = "https://divine-pride.net/api"

// Define a type for the window with jsyaml
declare global {
  interface Window {
    jsyaml: any
  }
}

export function ItemDbTranslator() {
  const { toast } = useToast()
  const [yamlContent, setYamlContent] = useState("")
  const [apiKey, setApiKey] = useState(DEFAULT_DIVINE_PRIDE_API_KEY)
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
      document.body.removeChild(script)
    }
  }, [])

  const addLog = (message: string) => {
    setLogs((prev) => [...prev, message])
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setFile(file)
    setOriginalFileName(file.name)
    addLog(`Arquivo selecionado: ${file.name}`)

    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string
        setYamlContent(content)
        addLog("Arquivo carregado com sucesso")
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

  const fetchItemName = async (itemId: string, apiKey: string, language = "en") => {
    try {
      addLog(`fetchItemName: Iniciando busca para item ID ${itemId}`)

      // Proxy interno primeiro: tem cache no servidor (compartilhado entre todos
      // os usuários), então IDs repetidos nem chegam a consumir a chave da API.
      try {
        const internalUrl = `/api/proxy/divine-pride?endpoint=Item/${itemId}&apiKey=${encodeURIComponent(
          apiKey,
        )}&language=${language}`
        const internalResp = await fetch(internalUrl, { signal: AbortSignal.timeout(10000) })
        if (internalResp.ok) {
          const data = await internalResp.json()
          if (data && data.name) {
            addLog(`fetchItemName: Item ID ${itemId} encontrado (proxy interno/cache)`)
            return data.name
          }
          if (data && !data.error) {
            addLog(`fetchItemName: Item ID ${itemId} não encontrado (proxy interno)`)
            return null
          }
        }
      } catch (internalError) {
        addLog(`fetchItemName: Proxy interno falhou para item ID ${itemId}, tentando CORS...`)
      }

      // Try with primary proxy first
      try {
        const targetUrl = `${DIVINE_PRIDE_API}/database/Item/${itemId}?apiKey=${apiKey}`
        const url = `${PRIMARY_PROXY}${encodeURIComponent(targetUrl)}`
        addLog(`fetchItemName: Tentando buscar item ID ${itemId} com proxy primário...`)

        const response = await fetch(url, {
          headers: {
            "Accept-Language": language,
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(10000), // 10 second timeout
        })

        if (response.ok) {
          const data = await response.json()
          if (data && data.name) {
            addLog(`fetchItemName: Item ID ${itemId} encontrado com sucesso (proxy primário)`)
            return data.name
          } else {
            addLog(`fetchItemName: Item ID ${itemId} não encontrado (proxy primário)`)
            return null
          }
        } else {
          addLog(`fetchItemName: Erro ao buscar item ID ${itemId} com proxy primário: ${response.status}`)
          throw new Error(`Status: ${response.status}`)
        }
      } catch (primaryError) {
        // Try with fallback proxy
        addLog(`fetchItemName: Tentando proxy alternativo para item ID ${itemId}...`)
        const fallbackTargetUrl = `${DIVINE_PRIDE_API}/database/Item/${itemId}?apiKey=${apiKey}`
        const fallbackUrl = `${FALLBACK_PROXY}${encodeURIComponent(fallbackTargetUrl)}`

        const fallbackResponse = await fetch(fallbackUrl, {
          headers: {
            "Accept-Language": language,
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(10000), // 10 second timeout
        })

        if (fallbackResponse.ok) {
          const data = await fallbackResponse.json()
          if (data && data.name) {
            addLog(`fetchItemName: Item ID ${itemId} encontrado com sucesso (proxy alternativo)`)
            return data.name
          } else {
            addLog(`fetchItemName: Item ID ${itemId} não encontrado (proxy alternativo)`)
            return null
          }
        } else {
          addLog(`fetchItemName: Erro ao buscar item ID ${itemId} com proxy alternativo: ${fallbackResponse.status}`)
          return null
        }
      }
    } catch (error) {
      addLog(
        `fetchItemName: Erro na requisição para item ID ${itemId}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      )
      return null
    }
  }

  const translateNames = async () => {
    if (!yamlLoaded) {
      toast({
        title: "Erro",
        description: "O parser YAML ainda não foi carregado. Aguarde um momento.",
        variant: "destructive",
      })
      return
    }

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
          description: "O arquivo não contém uma lista de itens válida.",
          variant: "destructive",
        })
        addLog("Erro: Estrutura de arquivo inválida")
        setIsTranslating(false)
        return
      }

      // Determinar onde estão os itens (array direto ou dentro de Body)
      const items = Array.isArray(parsedData) ? parsedData : parsedData.Body

      if (!items || !Array.isArray(items)) {
        toast({
          title: "Erro",
          description: "Não foi possível encontrar a lista de itens no arquivo.",
          variant: "destructive",
        })
        addLog("Erro: Lista de itens não encontrada")
        setIsTranslating(false)
        return
      }

      const totalItems = items.length
      let translatedCount = 0
      let successCount = 0

      for (const item of items) {
        if (item && item.Id) {
          const itemId = typeof item.Id === "number" ? item.Id : Number.parseInt(item.Id, 10)

          if (isNaN(itemId)) {
            addLog(`ID do item inválido encontrado: ${item.Id}. Pulando...`)
            continue
          }

          addLog(`Traduzindo item ID ${itemId}...`)
          const translatedName = await fetchItemName(itemId, apiKey, language)

          if (translatedName) {
            item.Name = translatedName
            addLog(`Item ID ${itemId} traduzido para: ${translatedName}`)
            successCount++
          } else {
            addLog(`Nome do item com ID ${itemId} não encontrado, mantendo o nome original.`)
          }
        }
        translatedCount++
        setProgress(Math.round((translatedCount / totalItems) * 100))
        // Add a small delay between requests to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 300))
      }

      // @ts-ignore - js-yaml is loaded dynamically
      const modifiedYaml = window.jsyaml.dump(parsedData, { indent: 2 })
      setYamlContent(modifiedYaml)

      toast({
        title: "Tradução concluída",
        description: `Tradução concluída! ${successCount} de ${totalItems} itens traduzidos com sucesso.`,
      })
      addLog("Tradução concluída com sucesso")
    } catch (error) {
      toast({
        title: "Erro na tradução",
        description: `Erro durante a tradução: ${error instanceof Error ? error.message : String(error)}`,
        variant: "destructive",
      })
      addLog(`Erro durante a tradução: ${error}`)
    } finally {
      setIsTranslating(false)
      setProgress(0)
    }
  }

  const downloadFile = () => {
    if (!yamlContent) {
      toast({
        title: "Erro",
        description: "Nenhum conteúdo YAML para baixar.",
        variant: "destructive",
      })
      return
    }

    try {
      const blob = new Blob([yamlContent], { type: "application/x-yaml" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")

      const outputFileName = file ? file.name.replace(/\.yml|\.yaml/, `-${language}.yml`) : `item_db_translated.yml`

      link.href = url
      link.download = outputFileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast({
        title: "Sucesso",
        description: `Arquivo "${outputFileName}" baixado com sucesso!`,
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

      <Card className="theme-card">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="file-input">Carregue o item_db.yml:</Label>
              <Input
                type="file"
                id="file-input"
                accept=".yml, .yaml"
                onChange={handleFileChange}
                className="hidden"
                ref={fileInputRef}
              />
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full">
                <Upload className="h-4 w-4 mr-2" /> Selecionar Arquivo
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="api-key-input">Chave da API do Divine Pride</Label>
              <Input
                type="text"
                id="api-key-input"
                placeholder="Sua chave de API"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Já vem uma chave configurada — é só traduzir. Troque só se quiser usar a sua.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language-select">Idioma para tradução</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o idioma" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt">Português</SelectItem>
                  <SelectItem value="en">Inglês</SelectItem>
                  <SelectItem value="ko-KR">Coreano</SelectItem>
                  <SelectItem value="es">Espanhol</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="yaml-editor">Conteúdo YAML</Label>
              <Textarea
                id="yaml-editor"
                placeholder="Conteúdo do arquivo YAML será exibido aqui..."
                value={yamlContent}
                readOnly
                className="h-64 font-mono text-sm"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                onClick={translateNames}
                disabled={!yamlContent || !apiKey || isTranslating || !yamlLoaded}
                className="flex-1"
              >
                Traduzir Nomes
              </Button>
              <Button
                onClick={downloadFile}
                disabled={!yamlContent || !yamlLoaded}
                variant="outline"
                className="flex-1"
              >
                <Download className="h-4 w-4 mr-2" /> Baixar Arquivo
              </Button>
            </div>

            {isTranslating && (
              <div className="space-y-2">
                <Label>Progresso da Tradução:</Label>
                <Progress value={progress} className="h-2" />
                <p className="text-sm text-center">{progress}% Concluído</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="logs">Logs:</Label>
              <div id="logs" className="h-[150px] overflow-y-auto p-2 border rounded-md bg-muted font-mono text-xs">
                {logs.map((log, index) => (
                  <div key={index} className="pb-1">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Alert className="bg-amber-950/30 border-amber-800">
        <AlertDescription>
          Esta ferramenta traduz os nomes dos itens em arquivos item_db.yml usando a API do Divine Pride. Certifique-se
          de ter uma chave de API válida para usar esta funcionalidade.
        </AlertDescription>
      </Alert>
    </div>
  )
}
