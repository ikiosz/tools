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
import { AlertCircle, Download, FileUp, Loader2, CheckCircle2, WifiOff, Server } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { DEFAULT_DIVINE_PRIDE_API_KEY } from "@/lib/divine-pride-api"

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

interface TranslationCache {
  [monsterId: number]: {
    name: string
    timestamp: number
    language: string
  }
}

interface TranslationStats {
  translated: number
  cached: number
  failed: number
  unchanged: number
  retries: number
}

// Lista de proxies CORS para tentar
const CORS_PROXIES = [
  "https://corsproxy.io/?",
  "https://cors-anywhere.herokuapp.com/",
  "https://api.allorigins.win/raw?url=",
]

// Função para formatar números com zero à esquerda
const formatNumber = (num: number): string => {
  return num < 10 ? `0${num}` : `${num}`
}

// Substituir a função formatYamlNumbers existente por esta versão melhorada
const formatYamlNumbers = (data: any): any => {
  if (!data) return data

  // Se for um array, processar cada item
  if (Array.isArray(data)) {
    return data.map((item) => formatYamlNumbers(item))
  }

  // Se for um objeto, processar cada propriedade
  if (typeof data === "object") {
    const result = { ...data }

    // Lista de campos que devem ter números formatados com zero à frente
    const fieldsToFormat = [
      "Id",
      "AttackRange",
      "SkillRange",
      "ChaseRange",
      "ElementLevel",
      "Ai",
      "Level",
      "Size",
      "Race",
      "Element",
    ]

    for (const key in result) {
      if (fieldsToFormat.includes(key) && typeof result[key] === "number" && result[key] >= 1 && result[key] <= 9) {
        // Manter como número, será formatado posteriormente
        result[key] = result[key]
      } else {
        // Processar recursivamente
        result[key] = formatYamlNumbers(result[key])
      }
    }

    return result
  }

  return data
}

// Função para formatar hora com zeros à esquerda
const formatTime = (): string => {
  const now = new Date()
  const hours = formatNumber(now.getHours())
  const minutes = formatNumber(now.getMinutes())
  const seconds = formatNumber(now.getSeconds())
  return `${hours}:${minutes}:${seconds}`
}

export function MobDbTranslator() {
  const { toast } = useToast()
  const [yamlContent, setYamlContent] = useState<string>("")
  const [translatedYaml, setTranslatedYaml] = useState<string>("")
  const [fileName, setFileName] = useState<string>("")
  const [apiKey, setApiKey] = useState<string>(DEFAULT_DIVINE_PRIDE_API_KEY)
  const [language, setLanguage] = useState<string>("pt")
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isCheckingApi, setIsCheckingApi] = useState<boolean>(false)
  const [apiStatus, setApiStatus] = useState<"unknown" | "online" | "offline">("unknown")
  const [progress, setProgress] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<boolean>(false)
  const [logs, setLogs] = useState<string[]>([])
  const [yamlLoaded, setYamlLoaded] = useState<boolean>(false)
  const [translationStats, setTranslationStats] = useState<TranslationStats | null>(null)
  const [currentMonster, setCurrentMonster] = useState<string>("")
  const [concurrency, setConcurrency] = useState<number>(3)
  const abortControllerRef = useRef<AbortController | null>(null)
  const [useInternalProxy, setUseInternalProxy] = useState<boolean>(true)
  const [useExternalProxy, setUseExternalProxy] = useState<boolean>(false)
  const [selectedProxy, setSelectedProxy] = useState<string | null>(null)
  const [requestDelay, setRequestDelay] = useState<number>(300)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load js-yaml from CDN
  useEffect(() => {
    const loadYamlParser = async () => {
      try {
        addLog("Carregando parser YAML...")

        // Verificar se já existe um script carregado
        if (document.getElementById("js-yaml-script")) {
          if (window.jsyaml) {
            setYamlLoaded(true)
            addLog("Parser YAML já estava carregado")
            return
          }
          // Se o script existe mas o objeto não, remover o script para recarregar
          document.getElementById("js-yaml-script")?.remove()
        }

        const script = document.createElement("script")
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/js-yaml/4.1.0/js-yaml.min.js"
        script.async = true
        script.id = "js-yaml-script"

        // Criar uma promessa para aguardar o carregamento
        const loadPromise = new Promise<void>((resolve, reject) => {
          script.onload = () => {
            if (window.jsyaml) {
              setYamlLoaded(true)
              addLog("YAML parser carregado com sucesso")
              resolve()
            } else {
              reject(new Error("jsyaml não foi definido após o carregamento"))
            }
          }
          script.onerror = () => {
            reject(new Error("Falha ao carregar o script js-yaml"))
          }
        })

        // Adicionar o script ao documento
        document.body.appendChild(script)

        // Aguardar o carregamento com timeout
        const timeoutPromise = new Promise<void>((_, reject) => {
          setTimeout(() => reject(new Error("Timeout ao carregar js-yaml")), 10000)
        })

        await Promise.race([loadPromise, timeoutPromise])
      } catch (error) {
        console.error("Erro ao carregar js-yaml:", error)
        addLog(`Erro ao carregar parser YAML: ${error instanceof Error ? error.message : String(error)}`)

        // Tentar carregar de CDN alternativa
        try {
          addLog("Tentando CDN alternativa...")
          const altScript = document.createElement("script")
          altScript.src = "https://unpkg.com/js-yaml@4.1.0/dist/js-yaml.min.js"
          altScript.async = true
          altScript.id = "js-yaml-script-alt"

          const altLoadPromise = new Promise<void>((resolve, reject) => {
            altScript.onload = () => {
              if (window.jsyaml) {
                setYamlLoaded(true)
                addLog("YAML parser carregado com sucesso (CDN alternativa)")
                resolve()
              } else {
                reject(new Error("jsyaml não foi definido após o carregamento alternativo"))
              }
            }
            altScript.onerror = () => {
              reject(new Error("Falha ao carregar o script js-yaml da CDN alternativa"))
            }
          })

          document.body.appendChild(altScript)
          await altLoadPromise
        } catch (altError) {
          console.error("Erro ao carregar js-yaml da CDN alternativa:", altError)
          addLog(
            `Erro ao carregar parser YAML (CDN alternativa): ${altError instanceof Error ? altError.message : String(altError)}`,
          )

          toast({
            title: "Erro",
            description:
              "Não foi possível carregar o parser YAML. Verifique sua conexão ou tente novamente mais tarde.",
            variant: "destructive",
          })
        }
      }
    }

    loadYamlParser()

    return () => {
      const script = document.getElementById("js-yaml-script")
      const altScript = document.getElementById("js-yaml-script-alt")
      if (script) document.body.removeChild(script)
      if (altScript) document.body.removeChild(altScript)
    }
  }, [])

  useEffect(() => {
    // Carregar a chave da API do localStorage se disponível
    const savedApiKey = localStorage.getItem("divinePrideApiKey")
    if (savedApiKey) {
      setApiKey(savedApiKey)
      addLog("Chave da API carregada do armazenamento local")
    }

    // Carregar configurações de proxy
    const savedUseInternalProxy = localStorage.getItem("useInternalProxy")
    if (savedUseInternalProxy !== null) {
      setUseInternalProxy(savedUseInternalProxy === "true")
    }

    const savedUseExternalProxy = localStorage.getItem("useExternalProxy")
    if (savedUseExternalProxy !== null) {
      setUseExternalProxy(savedUseExternalProxy === "true")
    }

    const savedRequestDelay = localStorage.getItem("requestDelay")
    if (savedRequestDelay !== null) {
      setRequestDelay(Number.parseInt(savedRequestDelay))
    }

    const savedConcurrency = localStorage.getItem("concurrency")
    if (savedConcurrency !== null) {
      setConcurrency(Number.parseInt(savedConcurrency))
    }
  }, [])

  const addLog = (message: string) => {
    setLogs((prev) => [...prev, `[${formatTime()}] ${message}`])
  }

  // Cache functions
  const getCache = (): TranslationCache => {
    try {
      const cached = localStorage.getItem("mobTranslationCache")
      return cached ? JSON.parse(cached) : {}
    } catch {
      return {}
    }
  }

  const saveCache = (cache: TranslationCache) => {
    try {
      localStorage.setItem("mobTranslationCache", JSON.stringify(cache))
    } catch (e) {
      addLog(`⚠️ Erro ao salvar cache: ${e}`)
    }
  }

  const clearCache = () => {
    localStorage.removeItem("mobTranslationCache")
    addLog("🗑️ Cache de traduções limpo")
    toast({
      title: "Cache limpo",
      description: "O cache de traduções foi limpo com sucesso.",
    })
  }

  const getCachedTranslation = (monsterId: number, lang: string): string | null => {
    const cache = getCache()
    const entry = cache[monsterId]
    if (entry && entry.language === lang) {
      const cacheAge = Date.now() - entry.timestamp
      const maxAge = 7 * 24 * 60 * 60 * 1000 // 7 dias
      if (cacheAge < maxAge) {
        return entry.name
      }
    }
    return null
  }

  const setCachedTranslation = (monsterId: number, name: string, lang: string) => {
    const cache = getCache()
    cache[monsterId] = { name, timestamp: Date.now(), language: lang }
    saveCache(cache)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null)
    setSuccess(false)
    setTranslatedYaml("")

    const file = event.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        setYamlContent(content)
        addLog(`Arquivo carregado: ${file.name} (${Math.round(content.length / 1024)} KB)`)

        // Verificar se o conteúdo parece ser YAML válido
        if (yamlLoaded && window.jsyaml) {
          try {
            const parsed = window.jsyaml.load(content)
            if (parsed) {
              addLog("Arquivo YAML parece válido")
            }
          } catch (yamlError) {
            addLog(
              `Aviso: O arquivo pode não ser um YAML válido: ${yamlError instanceof Error ? yamlError.message : String(yamlError)}`,
            )
          }
        }
      } catch (error) {
        addLog(`Erro ao ler o arquivo: ${error instanceof Error ? error.message : String(error)}`)
        toast({
          title: "Erro",
          description: "Não foi possível ler o arquivo. Verifique se o formato é válido.",
          variant: "destructive",
        })
      }
    }
    reader.readAsText(file)
  }

  // Função para usar o proxy interno (API route do Next.js)
  const fetchWithInternalProxy = async (monsterId: number): Promise<Response> => {
    const url = `/api/proxy/divine-pride?endpoint=Monster/${monsterId}&apiKey=${apiKey}&language=${language}`
    return fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    })
  }

  // Função para testar um proxy externo específico
  const testExternalProxy = async (proxyUrl: string, testMonsterId: number): Promise<Response | null> => {
    try {
      addLog(`Testando proxy externo: ${proxyUrl}`)
      const apiUrl = encodeURIComponent(
        `https://www.divine-pride.net/api/database/Monster/${testMonsterId}?apiKey=${apiKey}`,
      )
      const response = await fetch(`${proxyUrl}${apiUrl}`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      })
      return response
    } catch (error) {
      addLog(`Erro ao testar proxy ${proxyUrl}: ${error instanceof Error ? error.message : String(error)}`)
      return null
    }
  }

  // Função para testar todos os proxies externos e encontrar um que funcione
  const findWorkingExternalProxy = async (
    testMonsterId: number,
  ): Promise<{ proxy: string | null; response: Response | null }> => {
    for (const proxy of CORS_PROXIES) {
      const response = await testExternalProxy(proxy, testMonsterId)
      if (response && response.ok) {
        addLog(`✅ Proxy externo funcionando: ${proxy}`)
        return { proxy, response }
      }
    }
    return { proxy: null, response: null }
  }

  const checkApiConnection = async () => {
    if (!apiKey) {
      toast({
        title: "Erro",
        description: "Por favor, insira sua chave da API Divine Pride.",
        variant: "destructive",
      })
      return
    }

    setIsCheckingApi(true)
    setError(null)
    addLog("Verificando conexão com a API Divine Pride...")

    try {
      // Usar um ID de monstro conhecido para teste (Poring = 1002)
      const testMonsterId = 1002
      let response: Response | null = null
      let proxyUsed: string | null = null

      // Salvar configurações
      localStorage.setItem("useInternalProxy", useInternalProxy.toString())
      localStorage.setItem("useExternalProxy", useExternalProxy.toString())
      localStorage.setItem("requestDelay", requestDelay.toString())

      // 1. Tentar com proxy interno se habilitado
      if (useInternalProxy) {
        try {
          addLog("Tentando conexão via proxy interno...")
          response = await fetchWithInternalProxy(testMonsterId)

          if (response.ok) {
            proxyUsed = "interno"
            addLog("✅ Conexão via proxy interno bem-sucedida!")
          } else {
            const errorData = await response.json()
            addLog(`⚠️ Proxy interno falhou: ${errorData.error || response.statusText}`)
          }
        } catch (internalProxyError) {
          addLog(
            `⚠️ Erro ao usar proxy interno: ${internalProxyError instanceof Error ? internalProxyError.message : String(internalProxyError)}`,
          )
        }
      }

      // 2. Tentar conexão direta se não estiver usando proxy interno ou se o proxy interno falhou
      if (!proxyUsed && !useInternalProxy) {
        try {
          addLog("Tentando conexão direta com a API...")
          const directResponse = await fetch(
            `https://www.divine-pride.net/api/database/Monster/${testMonsterId}?apiKey=${apiKey}`,
            {
              method: "GET",
              headers: {
                Accept: "application/json",
              },
            },
          )

          if (directResponse.ok) {
            response = directResponse
            proxyUsed = null
            addLog("✅ Conexão direta com a API bem-sucedida!")
          } else {
            addLog(`⚠️ Conexão direta falhou: ${directResponse.status} ${directResponse.statusText}`)
          }
        } catch (directError) {
          addLog(
            `⚠️ Erro na conexão direta: ${directError instanceof Error ? directError.message : String(directError)}`,
          )
        }
      }

      // 3. Tentar com proxies externos se habilitado e as tentativas anteriores falharam
      if (!response && useExternalProxy) {
        addLog("Tentando conexão via proxies externos...")
        const { proxy, response: externalResponse } = await findWorkingExternalProxy(testMonsterId)

        if (proxy && externalResponse) {
          response = externalResponse
          proxyUsed = proxy
          addLog(`✅ Conexão via proxy externo ${proxy} bem-sucedida!`)
        } else {
          addLog("❌ Todos os proxies externos falharam")
        }
      }

      // Verificar resultado final
      if (response && response.ok) {
        const data = await response.json()
        setApiStatus("online")
        setSelectedProxy(proxyUsed)

        addLog(`✅ Conexão com a API bem-sucedida! Nome do monstro teste: ${data.name || "N/A"}`)
        toast({
          title: "Sucesso",
          description: proxyUsed
            ? `Conexão com a API Divine Pride estabelecida via proxy ${proxyUsed === "interno" ? "interno" : "externo"}!`
            : "Conexão direta com a API Divine Pride estabelecida com sucesso!",
        })
      } else {
        setApiStatus("offline")
        setError("Não foi possível conectar à API Divine Pride. Verifique sua chave de API e conexão com a internet.")
        addLog("❌ Todos os métodos de conexão falharam. A API pode estar indisponível ou a chave pode ser inválida.")
        toast({
          title: "Erro",
          description: "Não foi possível conectar à API. Verifique sua chave e conexão.",
          variant: "destructive",
        })
      }
    } catch (error) {
      setApiStatus("offline")
      console.error("Erro ao verificar API:", error)
      setError(`Erro ao verificar API: ${error instanceof Error ? error.message : String(error)}`)
      addLog(`❌ Erro ao verificar API: ${error instanceof Error ? error.message : String(error)}`)
      toast({
        title: "Erro",
        description: `Falha na verificação da API: ${error instanceof Error ? error.message : String(error)}`,
        variant: "destructive",
      })
    } finally {
      setIsCheckingApi(false)
    }
  }

  // Função para buscar dados de um monstro usando o método selecionado com retry
  const fetchMonsterData = async (monsterId: number, retryCount = 0): Promise<any> => {
    const maxRetries = 3
    const baseDelay = 1000

    try {
      let response: Response | null = null

      // 1. Usar proxy interno se selecionado
      if (useInternalProxy) {
        response = await fetchWithInternalProxy(monsterId)
      }
      // 2. Usar conexão direta se não estiver usando proxy interno
      else if (!useExternalProxy) {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 10000)
        
        response = await fetch(`https://www.divine-pride.net/api/database/Monster/${monsterId}?apiKey=${apiKey}`, {
          headers: {
            Accept: "application/json",
            "Accept-Language": language,
          },
          signal: controller.signal,
        })
        clearTimeout(timeoutId)
      }
      // 3. Usar proxy externo se selecionado
      else if (useExternalProxy) {
        // Fallback para o primeiro proxy da lista se nenhum foi verificado
        const proxyToUse = selectedProxy && selectedProxy !== "interno" ? selectedProxy : CORS_PROXIES[0]
        const apiUrl = encodeURIComponent(
          `https://www.divine-pride.net/api/database/Monster/${monsterId}?apiKey=${apiKey}`,
        )
        response = await fetch(`${proxyToUse}${apiUrl}`, {
          headers: {
            Accept: "application/json",
            "Accept-Language": language,
          },
        })
      }

      if (!response || !response.ok) {
        throw new Error(response ? `Status: ${response.status} ${response.statusText}` : "Falha na requisição")
      }

      return await response.json()
    } catch (error) {
      if (retryCount < maxRetries) {
        const delay = baseDelay * Math.pow(2, retryCount)
        addLog(`🔄 Retry ${retryCount + 1}/${maxRetries} para ID ${monsterId} (aguardando ${delay}ms)...`)
        await new Promise(resolve => setTimeout(resolve, delay))
        return fetchMonsterData(monsterId, retryCount + 1)
      }
      throw error
    }
  }

  // Processar monstros em lotes paralelos
  const processBatch = async (
    monsters: MobData[],
    stats: TranslationStats
  ): Promise<void> => {
    const batchSize = concurrency
    const totalBatches = Math.ceil(monsters.length / batchSize)

    for (let i = 0; i < monsters.length; i += batchSize) {
      if (abortControllerRef.current?.signal.aborted) {
        throw new Error("Tradução cancelada pelo usuário")
      }

      const batch = monsters.slice(i, i + batchSize)
      const batchNum = Math.floor(i / batchSize) + 1

      addLog(`📦 Processando lote ${batchNum}/${totalBatches} (${batch.length} monstros)...`)

      await Promise.all(
        batch.map(async (monster) => {
          if (!monster?.Id) return

          setCurrentMonster(monster.Name || `ID ${monster.Id}`)

          // Verificar cache primeiro
          const cached = getCachedTranslation(monster.Id, language)
          if (cached) {
            if (cached !== monster.Name) {
              const originalName = monster.Name
              monster.Name = cached
              stats.cached++
              addLog(`💾 Cache: "${originalName}" → "${cached}"`)
            } else {
              stats.unchanged++
            }
            return
          }

          try {
            const monsterData = await fetchMonsterData(monster.Id)

            if (monsterData?.name) {
              const translatedName = monsterData.name
              if (translatedName !== monster.Name) {
                const originalName = monster.Name
                monster.Name = translatedName
                stats.translated++
                addLog(`✅ Traduzido: "${originalName}" → "${translatedName}"`)
              } else {
                stats.unchanged++
                addLog(`ℹ️ Sem alteração: ${monster.Name}`)
              }
              setCachedTranslation(monster.Id, translatedName, language)
            } else {
              stats.unchanged++
              addLog(`ℹ️ Sem tradução disponível: ${monster.Name}`)
            }
          } catch (err) {
            stats.failed++
            addLog(`❌ Erro ID ${monster.Id}: ${err instanceof Error ? err.message : String(err)}`)
          }

          // Pequeno delay entre requisições para não sobrecarregar
          await new Promise(resolve => setTimeout(resolve, requestDelay))
        })
      )

      setProgress(Math.round(Math.min((i + batchSize) / monsters.length, 1) * 100))
    }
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

    if (!yamlLoaded || !window.jsyaml) {
      setError("O parser YAML ainda não foi carregado. Por favor, aguarde ou recarregue a página.")
      return
    }

    // Verificar se temos um método de conexão válido
    if (!useInternalProxy && !useExternalProxy && apiStatus !== "online") {
      setError("Por favor, verifique a conexão com a API antes de traduzir.")
      toast({
        title: "Aviso",
        description: "Clique em 'Verificar API' para testar a conexão antes de traduzir.",
        variant: "default",
      })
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
      let parsedData
      try {
        parsedData = window.jsyaml.load(yamlContent)
        addLog("Arquivo YAML analisado com sucesso")
      } catch (yamlError) {
        throw new Error(`Erro ao analisar YAML: ${yamlError instanceof Error ? yamlError.message : String(yamlError)}`)
      }

      // Verificar se o arquivo tem a estrutura esperada
      if (!parsedData) {
        throw new Error("Arquivo YAML vazio ou inválido")
      }

      // Determinar onde estão os monstros (array direto ou dentro de Body)
      let monsters
      if (Array.isArray(parsedData)) {
        monsters = parsedData
        addLog("Estrutura detectada: Array direto de monstros")
      } else if (parsedData.Body && Array.isArray(parsedData.Body)) {
        monsters = parsedData.Body
        addLog("Estrutura detectada: Objeto com array Body")
      } else {
        // Tentar encontrar qualquer array no objeto
        const possibleArrays = Object.entries(parsedData).filter(
          ([_, value]) => Array.isArray(value) && value.length > 0,
        )

        if (possibleArrays.length === 1) {
          const [arrayName, arrayValue] = possibleArrays[0]
          monsters = arrayValue as any[]
          addLog(`Estrutura detectada: Array encontrado em '${arrayName}'`)
        } else if (possibleArrays.length > 1) {
          // Tentar encontrar o array que parece conter monstros
          const monsterArray = possibleArrays.find(([_, arr]) =>
            (arr as any[]).some((item) => item.Id !== undefined && item.Name !== undefined),
          )

          if (monsterArray) {
            const [arrayName, arrayValue] = monsterArray
            monsters = arrayValue as any[]
            addLog(`Múltiplos arrays encontrados, usando '${arrayName}' que parece conter monstros`)
          } else {
            throw new Error(
              `Múltiplos arrays encontrados (${possibleArrays.map(([name]) => name).join(", ")}), mas nenhum parece conter monstros`,
            )
          }
        } else {
          throw new Error("Não foi possível encontrar um array de monstros no arquivo")
        }
      }

      if (!monsters || !Array.isArray(monsters) || monsters.length === 0) {
        throw new Error("Não foi possível encontrar monstros no arquivo ou a lista está vazia")
      }

      addLog(`Encontrados ${monsters.length} monstros para traduzir`)
      addLog(`Modo: ${concurrency} requisições simultâneas, delay ${requestDelay}ms`)

      // Inicializar stats e controller de abort
      const stats: TranslationStats = { translated: 0, cached: 0, failed: 0, unchanged: 0, retries: 0 }
      setTranslationStats(stats)
      abortControllerRef.current = new AbortController()

      // Processar em lotes paralelos
      await processBatch(monsters, stats)

      // Formatar números e converter de volta para YAML
      addLog("Formatando números e convertendo dados traduzidos de volta para YAML...")
      let newYamlContent
      try {
        // Primeiro aplicar a formatação para processar estruturas aninhadas
        const formattedData = formatYamlNumbers(parsedData)

        // Converter para YAML
        let yamlString = window.jsyaml.dump(formattedData, { indent: 2 })

        // Usar expressões regulares para substituir números de 1 a 9 nos campos específicos
        const fieldsToFormat = [
          "Id:",
          "AttackRange:",
          "SkillRange:",
          "ChaseRange:",
          "ElementLevel:",
          "Ai:",
          "Level:",
          "Size:",
          "Race:",
          "Element:",
        ]

        // Criar um padrão regex que corresponda a qualquer um dos campos seguido por um espaço e um único dígito
        const pattern = new RegExp(`(${fieldsToFormat.join("|")})\\s+(\\d)\\b`, "g")

        // Substituir por campo + espaço + 0 + dígito
        yamlString = yamlString.replace(pattern, "$1 0$2")

        newYamlContent = yamlString
        addLog("Formatação e conversão para YAML concluídas com sucesso")
      } catch (yamlError) {
        throw new Error(
          `Erro ao converter para YAML: ${yamlError instanceof Error ? yamlError.message : String(yamlError)}`,
        )
      }

      setTranslatedYaml(newYamlContent)
      setTranslationStats(stats)

      setSuccess(true)
      const totalProcessed = stats.translated + stats.cached + stats.failed + stats.unchanged
      toast({
        title: "Sucesso",
        description: `${stats.translated} traduzidos, ${stats.cached} do cache, ${stats.failed} falhas, ${stats.unchanged} sem alteração.`,
      })
      addLog(
        `✅ Tradução concluída: ${stats.translated} traduzidos, ${stats.cached} do cache, ${stats.failed} falhas, ${stats.unchanged} sem alteração (${totalProcessed} total)`
      )
    } catch (err) {
      if (err instanceof Error && err.message === "Tradução cancelada pelo usuário") {
        addLog("⛔ Tradução cancelada pelo usuário")
        toast({
          title: "Cancelado",
          description: "A tradução foi cancelada.",
          variant: "default",
        })
      } else {
        setError(`Erro ao traduzir: ${err instanceof Error ? err.message : String(err)}`)
        toast({
          title: "Erro na tradução",
          description: `${err instanceof Error ? err.message : String(err)}`,
          variant: "destructive",
        })
        addLog(`❌ ${err instanceof Error ? err.message : String(err)}`)
      }
    } finally {
      setIsLoading(false)
      setCurrentMonster("")
      abortControllerRef.current = null
    }
  }

  const cancelTranslation = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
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

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card className="bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Tradutor de Mob DB
            {apiStatus !== "unknown" && (
              <Badge variant={apiStatus === "online" ? "default" : "destructive"} className="ml-2">
                {apiStatus === "online" ? (
                  <span className="flex items-center">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> API Online
                    {selectedProxy && (
                      <span className="text-xs ml-1">
                        {selectedProxy === "interno" ? "(proxy interno)" : "(proxy externo)"}
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="flex items-center">
                    <WifiOff className="h-3 w-3 mr-1" /> API Offline
                  </span>
                )}
              </Badge>
            )}
          </CardTitle>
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
              <div className="flex items-center gap-2">
                <Input
                  id="api-key-input"
                  type="password"
                  placeholder="Sua chave de API"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={checkApiConnection} variant="outline" disabled={isCheckingApi || !apiKey}>
                  {isCheckingApi ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verificar API"}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Já vem uma chave configurada — é só traduzir. Quer usar a sua? Obtenha em:{" "}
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

            <div className="border rounded-md p-4 space-y-4">
              <h3 className="text-sm font-medium flex items-center">
                <Server className="h-4 w-4 mr-2" /> Configurações de Conexão
              </h3>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Switch id="use-internal-proxy" checked={useInternalProxy} onCheckedChange={setUseInternalProxy} />
                  <Label htmlFor="use-internal-proxy">Usar proxy interno (recomendado)</Label>
                </div>
                <span className="text-xs text-muted-foreground">Mais estável em hospedagem</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Switch id="use-external-proxy" checked={useExternalProxy} onCheckedChange={setUseExternalProxy} />
                  <Label htmlFor="use-external-proxy">Usar proxy externo (alternativa)</Label>
                </div>
                <span className="text-xs text-muted-foreground">Pode ser mais lento</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="concurrency">Requisições simultâneas</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="concurrency"
                    type="number"
                    min="1"
                    max="10"
                    value={concurrency}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const parsed = Number.parseInt(e.target.value)
                      const val = Number.isNaN(parsed) || parsed < 1 ? 1 : parsed
                      setConcurrency(val)
                      localStorage.setItem("concurrency", val.toString())
                    }}
                    className="w-24"
                  />
                  <span className="text-xs text-muted-foreground">
                    Mais requisições = mais rápido, mas pode ser bloqueado
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="request-delay">Intervalo entre requisições (ms)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="request-delay"
                    type="number"
                    min="100"
                    max="2000"
                    value={requestDelay}
                    onChange={(e) => setRequestDelay(Number.parseInt(e.target.value) || 300)}
                    className="w-24"
                  />
                  <span className="text-xs text-muted-foreground">
                    Valores maiores evitam bloqueio por limite de requisições
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <span className="text-sm text-muted-foreground">
                  Cache: {Object.keys(getCache()).length} monstros armazenados
                </span>
                <Button variant="outline" size="sm" onClick={clearCache}>
                  Limpar Cache
                </Button>
              </div>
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
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Progresso da Tradução</h3>
              <Button variant="destructive" size="sm" onClick={cancelTranslation}>
                Cancelar
              </Button>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-blue-600">
                    {currentMonster ? `Traduzindo: ${currentMonster}` : "Inicializando..."}
                  </span>
                  <span className="font-bold">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
              {translationStats && (
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="bg-green-50 dark:bg-green-900/20 rounded p-2">
                    <div className="font-bold text-green-600">{translationStats.translated}</div>
                    <div className="text-muted-foreground">Traduzidos</div>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded p-2">
                    <div className="font-bold text-blue-600">{translationStats.cached}</div>
                    <div className="text-muted-foreground">Do Cache</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900/20 rounded p-2">
                    <div className="font-bold text-gray-600">{translationStats.unchanged}</div>
                    <div className="text-muted-foreground">Sem Alteração</div>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 rounded p-2">
                    <div className="font-bold text-red-600">{translationStats.failed}</div>
                    <div className="text-muted-foreground">Falhas</div>
                  </div>
                </div>
              )}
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
          {selectedProxy && (
            <p className="mt-2">
              <strong>Nota:</strong> Usando proxy {selectedProxy === "interno" ? "interno" : "externo"} para contornar
              restrições de acesso à API. Isso pode afetar a velocidade das requisições.
            </p>
          )}
        </AlertDescription>
      </Alert>
    </div>
  )
}
