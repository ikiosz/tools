"use client"

import { Label } from "@/components/ui/label"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Upload, FileDown, Info, AlertCircle, FileSearch, HelpCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"

// Definição dos tipos de versão do map_cache
type MapCacheVersion = "unknown" | "v1" | "v2" | "v3" | "v4" | "v5" | "custom"

// Características de cada versão
interface VersionInfo {
  name: string
  description: string
  headerSize: number
  mapEntryHeaderSize: number
  hasWaterCells: boolean
  hasAltitude: boolean
  maxMaps: number
}

// Tipo para representar um mapa no arquivo map_cache.dat
type MapEntry = {
  name: string
  width: number
  height: number
  size: number
  waterCells?: number
  altitude?: number
  data?: ArrayBuffer
  modified?: boolean
}

export function MapCacheEditor() {
  const { toast } = useToast()
  const [maps, setMaps] = useState<MapEntry[]>([])
  const [selectedMap, setSelectedMap] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [detectedVersion, setDetectedVersion] = useState<MapCacheVersion>("unknown")
  const [selectedVersion, setSelectedVersion] = useState<MapCacheVersion>("unknown")
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null)
  const [hexView, setHexView] = useState<string>("")
  const [ignoreMapLimit, setIgnoreMapLimit] = useState<boolean>(false)
  const [customHeaderSize, setCustomHeaderSize] = useState<number>(2)
  const [customMapCount, setCustomMapCount] = useState<number>(0)
  const [customMapEntrySize, setCustomMapEntrySize] = useState<number>(20)
  const [customHasWaterCells, setCustomHasWaterCells] = useState<boolean>(false)
  const [customHasAltitude, setCustomHasAltitude] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Informações sobre as diferentes versões do map_cache
  const versionInfo: Record<MapCacheVersion, VersionInfo> = {
    unknown: {
      name: "Desconhecida",
      description: "Versão não detectada",
      headerSize: 2,
      mapEntryHeaderSize: 20,
      hasWaterCells: false,
      hasAltitude: false,
      maxMaps: 10000,
    },
    v1: {
      name: "Versão 1",
      description: "Formato antigo (pre-2012)",
      headerSize: 2,
      mapEntryHeaderSize: 20, // 12 (nome) + 2 (largura) + 2 (altura) + 4 (tamanho)
      hasWaterCells: false,
      hasAltitude: false,
      maxMaps: 50000,
    },
    v2: {
      name: "Versão 2",
      description: "Formato com células de água",
      headerSize: 2,
      mapEntryHeaderSize: 24, // 12 (nome) + 2 (largura) + 2 (altura) + 4 (tamanho) + 4 (células de água)
      hasWaterCells: true,
      hasAltitude: false,
      maxMaps: 50000,
    },
    v3: {
      name: "Versão 3",
      description: "Formato com células de água e altitude",
      headerSize: 2,
      mapEntryHeaderSize: 28, // 12 (nome) + 2 (largura) + 2 (altura) + 4 (tamanho) + 4 (células de água) + 4 (altitude)
      hasWaterCells: true,
      hasAltitude: true,
      maxMaps: 50000,
    },
    v4: {
      name: "Versão 4 (rAthena)",
      description: "Formato atual do rAthena",
      headerSize: 6, // 2 (versão) + 4 (número de mapas)
      mapEntryHeaderSize: 24, // 12 (nome) + 2 (largura) + 2 (altura) + 4 (tamanho) + 4 (células de água)
      hasWaterCells: true,
      hasAltitude: false,
      maxMaps: 50000,
    },
    v5: {
      name: "Versão 5 (rAthena Extended)",
      description: "Formato estendido do rAthena",
      headerSize: 6, // 2 (versão) + 4 (número de mapas)
      mapEntryHeaderSize: 28, // 12 (nome) + 2 (largura) + 2 (altura) + 4 (tamanho) + 4 (células de água) + 4 (altitude)
      hasWaterCells: true,
      hasAltitude: true,
      maxMaps: 50000,
    },
    custom: {
      name: "Personalizada",
      description: "Configuração manual do formato",
      headerSize: 2,
      mapEntryHeaderSize: 20,
      hasWaterCells: false,
      hasAltitude: false,
      maxMaps: 100000,
    },
  }

  // Efeito para atualizar as configurações personalizadas quando a versão muda
  useEffect(() => {
    if (selectedVersion !== "custom") {
      const info = versionInfo[selectedVersion]
      setCustomHeaderSize(info.headerSize)
      setCustomMapEntrySize(info.mapEntryHeaderSize)
      setCustomHasWaterCells(info.hasWaterCells)
      setCustomHasAltitude(info.hasAltitude)
    }
  }, [selectedVersion])

  // Efeito para recarregar o arquivo quando a versão selecionada muda
  useEffect(() => {
    if (fileBuffer && selectedVersion !== "unknown") {
      try {
        if (selectedVersion === "custom") {
          // Atualizar as informações da versão personalizada
          versionInfo.custom.headerSize = customHeaderSize
          versionInfo.custom.mapEntryHeaderSize = customMapEntrySize
          versionInfo.custom.hasWaterCells = customHasWaterCells
          versionInfo.custom.hasAltitude = customHasAltitude
        }

        parseMapCache(fileBuffer, selectedVersion)
      } catch (error) {
        console.error("Erro ao recarregar arquivo com nova versão:", error)
        toast({
          title: "Erro ao processar arquivo",
          description: `Falha ao processar o arquivo com a versão ${versionInfo[selectedVersion].name}`,
          variant: "destructive",
        })
      }
    }
  }, [
    selectedVersion,
    ignoreMapLimit,
    customHeaderSize,
    customMapEntrySize,
    customHasWaterCells,
    customHasAltitude,
    customMapCount,
  ])

  // Função para gerar visualização hexadecimal
  const generateHexView = (buffer: ArrayBuffer, maxBytes = 256) => {
    const bytes = new Uint8Array(buffer.slice(0, Math.min(buffer.byteLength, maxBytes)))
    let hexString = ""
    let asciiString = ""
    let result = ""

    for (let i = 0; i < bytes.length; i++) {
      // Adicionar endereço no início de cada linha
      if (i % 16 === 0) {
        if (i > 0) {
          result += hexString + " | " + asciiString + "\n"
          hexString = ""
          asciiString = ""
        }
        result += i.toString(16).padStart(8, "0") + ": "
      }

      // Adicionar byte em hex
      const byte = bytes[i]
      hexString += byte.toString(16).padStart(2, "0") + " "

      // Adicionar caractere ASCII se for imprimível, ou ponto se não for
      asciiString += byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : "."
    }

    // Adicionar a última linha
    if (hexString) {
      // Preencher espaços para alinhar a última linha
      while (hexString.length < 48) {
        hexString += "   "
      }
      result += hexString + " | " + asciiString
    }

    return result
  }

  // Função para detectar a versão do arquivo map_cache
  const detectVersion = (buffer: ArrayBuffer): MapCacheVersion => {
    try {
      const view = new DataView(buffer)
      console.log(`Detectando versão do arquivo, tamanho: ${buffer.byteLength} bytes`)

      // Gerar visualização hexadecimal para depuração
      setHexView(generateHexView(buffer))

      // Verificar tamanho mínimo
      if (buffer.byteLength < 6) {
        console.log("Arquivo muito pequeno, assumindo versão v1")
        return "v1" // Provavelmente versão antiga com apenas contador de mapas
      }

      // Tentar ler o cabeçalho como versão 4 ou 5
      const possibleVersion = view.getUint16(0, true)
      console.log(`Possível identificador de versão: ${possibleVersion}`)

      // Se o primeiro valor for 0x0001 ou 0x0002, provavelmente é v4 ou v5
      if (possibleVersion === 1 || possibleVersion === 2) {
        const mapCount = view.getUint32(2, true)
        console.log(`Detectado possível formato v4/v5 com ${mapCount} mapas`)

        // Verificar se o número de mapas é razoável
        if (mapCount > 0 && mapCount < 10000) {
          // Tentar determinar se é v4 ou v5 baseado no tamanho do arquivo
          const expectedMinSize = 6 + mapCount * 24 // Tamanho mínimo para v4
          const expectedMaxSize = 6 + mapCount * 28 // Tamanho mínimo para v5

          if (buffer.byteLength >= expectedMaxSize) {
            console.log("Detectado formato v5")
            return "v5"
          } else if (buffer.byteLength >= expectedMinSize) {
            console.log("Detectado formato v4")
            return "v4"
          }
        }
      }

      // Tentar detectar versões mais antigas
      // Ler o número de mapas como v1
      const mapCount = view.getUint16(0, true)
      console.log(`Detectado possível formato antigo com ${mapCount} mapas`)

      // Verificar se o número de mapas é razoável
      if (mapCount > 0 && mapCount < 10000) {
        // Estimar o tamanho esperado para diferentes versões
        const minSizeV1 = 2 + mapCount * 20
        const minSizeV2 = 2 + mapCount * 24
        const minSizeV3 = 2 + mapCount * 28

        if (buffer.byteLength >= minSizeV3) {
          console.log("Detectado formato v3")
          return "v3"
        } else if (buffer.byteLength >= minSizeV2) {
          console.log("Detectado formato v2")
          return "v2"
        } else if (buffer.byteLength >= minSizeV1) {
          console.log("Detectado formato v1")
          return "v1"
        }
      }

      // Se não conseguimos determinar, sugerir formato personalizado
      console.log("Não foi possível detectar a versão, sugerindo formato personalizado")
      return "custom"
    } catch (error) {
      console.error("Erro ao detectar versão:", error)
      return "custom" // Usar formato personalizado como fallback em caso de erro
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsLoading(true)
    try {
      const buffer = await file.arrayBuffer()
      setFileBuffer(buffer)

      // Verificar se o arquivo tem um tamanho mínimo razoável
      if (buffer.byteLength < 14) {
        // Pelo menos 2 bytes para o contador + 12 bytes para um nome de mapa
        throw new Error("Arquivo muito pequeno para ser um map_cache.dat válido")
      }

      console.log(`Arquivo carregado: ${file.name}, Tamanho: ${buffer.byteLength} bytes`)

      // Detectar versão do arquivo
      const version = detectVersion(buffer)
      setDetectedVersion(version)
      setSelectedVersion(version)

      console.log(`Versão detectada: ${version} (${versionInfo[version].name})`)

      // Analisar o arquivo com a versão detectada
      try {
        const parsed = parseMapCache(buffer, version)

        toast({
          title: "Arquivo carregado com sucesso",
          description: `${parsed.length} mapas encontrados no arquivo. Versão detectada: ${versionInfo[version].name}`,
        })
      } catch (parseError) {
        console.error("Erro no parsing inicial, tentando outras versões:", parseError)

        // Tentar outras versões se a detecção automática falhar
        let success = false
        const versionsToTry: MapCacheVersion[] = ["v1", "v2", "v3", "v4", "v5"]

        for (const tryVersion of versionsToTry) {
          if (tryVersion === version) continue // Pular a versão que já falhou

          try {
            console.log(`Tentando versão alternativa: ${tryVersion}`)
            const parsedAlt = parseMapCache(buffer, tryVersion)
            // Se chegou aqui, conseguiu parsear com sucesso
            setSelectedVersion(tryVersion)
            setDetectedVersion(tryVersion)
            success = true

            toast({
              title: "Arquivo carregado com sucesso",
              description: `${parsedAlt.length} mapas encontrados usando versão alternativa: ${versionInfo[tryVersion].name}`,
            })

            break
          } catch (e) {
            console.log(`Falha ao tentar versão ${tryVersion}: ${e.message}`)
            // Continuar tentando outras versões
          }
        }

        if (!success) {
          // Se nenhuma versão padrão funcionou, sugerir formato personalizado
          setSelectedVersion("custom")

          // Tentar extrair informações básicas para configuração personalizada
          try {
            const view = new DataView(buffer)
            const possibleMapCount = view.getUint16(0, true)
            setCustomMapCount(possibleMapCount)

            toast({
              title: "Formato não reconhecido",
              description: "Tente usar o formato personalizado para configurar manualmente os parâmetros de leitura.",
              variant: "default",
            })
          } catch (e) {
            throw parseError // Re-lançar o erro original se nenhuma versão funcionou
          }
        }
      }
    } catch (error) {
      console.error("Erro ao carregar arquivo:", error)
      toast({
        title: "Erro ao carregar arquivo",
        description: error.message || "O arquivo não parece ser um map_cache.dat válido.",
        variant: "destructive",
      })
      // Limpar os mapas em caso de erro
      setMaps([])
    } finally {
      setIsLoading(false)
    }
  }

  // Função para analisar o arquivo map_cache de acordo com a versão
  const parseMapCache = (buffer: ArrayBuffer, version: MapCacheVersion) => {
    try {
      const view = new DataView(buffer)
      const info = versionInfo[version]
      let mapCount = 0
      let offset = 0

      console.log(`Iniciando análise do arquivo com versão ${version}, tamanho: ${buffer.byteLength} bytes`)

      // Ler o cabeçalho de acordo com a versão
      if (version === "v4" || version === "v5") {
        // Pular o identificador de versão
        const fileVersion = view.getUint16(offset, true)
        console.log(`Identificador de versão lido: ${fileVersion}`)
        offset += 2
        mapCount = view.getUint32(offset, true)
        offset += 4
      } else if (version === "custom" && customMapCount > 0) {
        // Usar o número de mapas fornecido pelo usuário
        mapCount = customMapCount
        offset = customHeaderSize
      } else {
        // Versões antigas têm apenas o contador de mapas
        mapCount = view.getUint16(offset, true)
        offset += 2
      }

      console.log(`Processando ${mapCount} mapas, versão ${version}, offset atual: ${offset}`)

      // Validar o número de mapas
      const maxMaps = ignoreMapLimit ? 1000000 : info.maxMaps
      if (mapCount <= 0 || mapCount > maxMaps) {
        console.error(`Número de mapas inválido ou muito alto: ${mapCount}`)

        if (version !== "custom") {
          throw new Error(
            `Número de mapas inválido ou muito alto: ${mapCount}. Tente usar o formato personalizado ou ativar "Ignorar limite de mapas".`,
          )
        }
      }

      const parsedMaps: MapEntry[] = []
      const mapEntryHeaderSize = version === "custom" ? customMapEntrySize : info.mapEntryHeaderSize
      const hasWaterCells = version === "custom" ? customHasWaterCells : info.hasWaterCells
      const hasAltitude = version === "custom" ? customHasAltitude : info.hasAltitude

      // Limitar o número de mapas para evitar loops infinitos
      const effectiveMapCount = Math.min(mapCount, 10000)

      for (let i = 0; i < effectiveMapCount; i++) {
        // Verificar se temos espaço suficiente para ler o nome do mapa
        if (offset + 12 > buffer.byteLength) {
          console.warn(`Espaço insuficiente para ler o nome do mapa ${i + 1}/${effectiveMapCount}`)
          break
        }

        // Ler o nome do mapa (até 12 caracteres)
        let mapName = ""
        for (let j = 0; j < 12; j++) {
          const charCode = view.getUint8(offset + j)
          if (charCode !== 0) {
            mapName += String.fromCharCode(charCode)
          } else {
            break
          }
        }
        offset += 12

        // Verificar se o nome do mapa é válido
        const validMapName = /^[a-zA-Z0-9_-]+$/.test(mapName)
        if (!mapName || !validMapName) {
          console.warn(`Nome de mapa inválido encontrado: "${mapName}", tentando continuar...`)

          // Se o nome não for válido, podemos estar lendo bytes errados
          // Vamos tentar ajustar o offset e continuar
          if (i === 0) {
            // Se o primeiro mapa já tem nome inválido, provavelmente o formato está errado
            throw new Error("Formato de arquivo inválido: nome de mapa inválido encontrado")
          }

          // Pular para o próximo mapa
          offset += mapEntryHeaderSize - 12
          continue
        }

        console.log(`Processando mapa: "${mapName}", offset atual: ${offset}`)

        // Verificar se temos espaço suficiente para ler as dimensões e tamanho
        if (offset + 8 > buffer.byteLength) {
          console.warn(`Espaço insuficiente para ler as dimensões do mapa ${mapName}`)
          break
        }

        // Ler dimensões e tamanho
        const width = view.getUint16(offset, true)
        offset += 2
        const height = view.getUint16(offset, true)
        offset += 2
        const size = view.getUint32(offset, true)
        offset += 4

        console.log(`Mapa: ${mapName}, Dimensões: ${width}x${height}, Tamanho: ${size} bytes, offset: ${offset}`)

        // Ler informações adicionais de acordo com a versão
        let waterCells = 0
        let altitude = 0

        if (hasWaterCells && offset + 4 <= buffer.byteLength) {
          waterCells = view.getUint32(offset, true)
          offset += 4
          console.log(`Células de água: ${waterCells}`)
        }

        if (hasAltitude && offset + 4 <= buffer.byteLength) {
          altitude = view.getUint32(offset, true)
          offset += 4
          console.log(`Altitude: ${altitude}`)
        }

        // Verificar se o tamanho declarado é válido
        if (size <= 0 || size > 100 * 1024 * 1024) {
          // Limite de 100MB por mapa como segurança
          console.warn(`Tamanho inválido para o mapa ${mapName}: ${size} bytes, pulando...`)
          continue
        }

        // Verificar se temos espaço suficiente para ler os dados do mapa
        if (offset + size > buffer.byteLength) {
          console.warn(`Espaço insuficiente para ler os dados do mapa ${mapName}`)
          break
        }

        // Armazenar os dados do mapa
        const mapData = buffer.slice(offset, offset + size)
        offset += size

        parsedMaps.push({
          name: mapName,
          width,
          height,
          size,
          waterCells: hasWaterCells ? waterCells : undefined,
          altitude: hasAltitude ? altitude : undefined,
          data: mapData,
        })

        // Limitar o número de mapas para evitar problemas de memória
        if (parsedMaps.length >= 1000) {
          console.warn("Limite de 1000 mapas atingido, interrompendo o parsing")
          break
        }
      }

      if (parsedMaps.length === 0) {
        throw new Error("Nenhum mapa válido encontrado no arquivo")
      }

      console.log(`Processados com sucesso ${parsedMaps.length} mapas`)
      setMaps(parsedMaps)
      return parsedMaps
    } catch (error) {
      console.error("Erro ao analisar o arquivo:", error)
      throw new Error(`Formato de arquivo inválido: ${error.message}`)
    }
  }

  const updateMapProperty = (index: number, property: keyof MapEntry, value: any) => {
    setMaps(
      maps.map((map, i) => {
        if (i === index) {
          return { ...map, [property]: value, modified: true }
        }
        return map
      }),
    )
  }

  const generateMapCacheFile = () => {
    try {
      const info = versionInfo[selectedVersion]

      // Usar configurações personalizadas se necessário
      const headerSize = selectedVersion === "custom" ? customHeaderSize : info.headerSize
      const hasWaterCells = selectedVersion === "custom" ? customHasWaterCells : info.hasWaterCells
      const hasAltitude = selectedVersion === "custom" ? customHasAltitude : info.hasAltitude

      // Calcular o tamanho total do arquivo
      let totalSize = headerSize // Tamanho do cabeçalho

      maps.forEach((map) => {
        totalSize += 12 // Nome do mapa (12 bytes)
        totalSize += 2 // Largura (2 bytes)
        totalSize += 2 // Altura (2 bytes)
        totalSize += 4 // Tamanho dos dados (4 bytes)

        if (hasWaterCells) {
          totalSize += 4 // Células de água (4 bytes)
        }

        if (hasAltitude) {
          totalSize += 4 // Altitude (4 bytes)
        }

        totalSize += map.size // Dados do mapa
      })

      const buffer = new ArrayBuffer(totalSize)
      const view = new DataView(buffer)

      let offset = 0

      // Escrever o cabeçalho de acordo com a versão
      if (selectedVersion === "v4" || selectedVersion === "v5") {
        // Identificador de versão (1 para v4, 2 para v5)
        view.setUint16(offset, selectedVersion === "v4" ? 1 : 2, true)
        offset += 2

        // Número de mapas
        view.setUint32(offset, maps.length, true)
        offset += 4
      } else if (selectedVersion === "custom") {
        // Para formato personalizado, preencher o cabeçalho com zeros
        for (let i = 0; i < customHeaderSize; i++) {
          view.setUint8(offset, 0)
          offset++
        }

        // Se o cabeçalho tiver pelo menos 2 bytes, escrever o número de mapas
        if (customHeaderSize >= 2) {
          view.setUint16(0, maps.length, true)
        }
      } else {
        // Versões antigas têm apenas o contador de mapas
        view.setUint16(offset, maps.length, true)
        offset += 2
      }

      maps.forEach((map) => {
        // Escrever o nome do mapa
        for (let i = 0; i < 12; i++) {
          if (i < map.name.length) {
            view.setUint8(offset + i, map.name.charCodeAt(i))
          } else {
            view.setUint8(offset + i, 0) // Preencher com zeros
          }
        }
        offset += 12

        // Escrever dimensões e tamanho
        view.setUint16(offset, map.width, true)
        offset += 2
        view.setUint16(offset, map.height, true)
        offset += 2
        view.setUint32(offset, map.size, true)
        offset += 4

        // Escrever informações adicionais de acordo com a versão
        if (hasWaterCells) {
          view.setUint32(offset, map.waterCells || 0, true)
          offset += 4
        }

        if (hasAltitude) {
          view.setUint32(offset, map.altitude || 0, true)
          offset += 4
        }

        // Escrever dados do mapa
        if (map.data) {
          const mapData = new Uint8Array(map.data)
          const targetArray = new Uint8Array(buffer, offset, map.size)
          targetArray.set(mapData)
          offset += map.size
        }
      })

      return buffer
    } catch (error) {
      console.error("Erro ao gerar arquivo:", error)
      toast({
        title: "Erro ao gerar arquivo",
        description: "Não foi possível criar o arquivo map_cache.dat",
        variant: "destructive",
      })
      return null
    }
  }

  const downloadMapCache = () => {
    const buffer = generateMapCacheFile()
    if (!buffer) return

    const blob = new Blob([buffer], { type: "application/octet-stream" })
    const url = URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = url
    a.download = "map_cache.dat"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Arquivo salvo com sucesso",
      description: `O arquivo map_cache.dat foi gerado e baixado (Versão: ${versionInfo[selectedVersion].name}).`,
    })
  }

  // Converte o valor do input para inteiro, evitando NaN (que corromperia o .dat com 0 silenciosamente)
  const toSafeInt = (value: string) => {
    const n = Number.parseInt(value)
    return Number.isNaN(n) ? 0 : n
  }

  const formatSize = (size: number) => {
    if (size < 1024) return `${size} B`
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`
    return `${(size / (1024 * 1024)).toFixed(2)} MB`
  }

  return (
    <Tabs defaultValue="maps">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="maps">Mapas</TabsTrigger>
        <TabsTrigger value="version">Versão</TabsTrigger>
        <TabsTrigger value="hex">Visualização Hex</TabsTrigger>
        <TabsTrigger value="info">Informações</TabsTrigger>
      </TabsList>

      <TabsContent value="maps" className="space-y-4">
        <div className="flex items-center gap-4 mb-4">
          <input ref={fileInputRef} type="file" accept=".dat" onChange={handleFileUpload} className="hidden" />
          <Button onClick={() => fileInputRef.current?.click()} variant="outline" disabled={isLoading}>
            <Upload className="h-4 w-4 mr-2" /> Carregar map_cache.dat
          </Button>
          <Button onClick={downloadMapCache} variant="outline" disabled={maps.length === 0}>
            <FileDown className="h-4 w-4 mr-2" /> Baixar map_cache.dat
          </Button>

          {detectedVersion !== "unknown" && (
            <div className="ml-auto flex items-center">
              <span className="text-sm mr-2">Versão detectada:</span>
              <Badge variant="outline" className="bg-green-950/50 text-green-500 border-green-800">
                {versionInfo[detectedVersion].name}
              </Badge>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2 mb-4">
          <Checkbox
            id="ignore-map-limit"
            checked={ignoreMapLimit}
            onCheckedChange={(checked) => setIgnoreMapLimit(!!checked)}
          />
          <Label htmlFor="ignore-map-limit">Ignorar limite de mapas (use para arquivos com muitos mapas)</Label>
        </div>

        {maps.length > 0 ? (
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Largura</TableHead>
                  <TableHead>Altura</TableHead>
                  <TableHead>Tamanho</TableHead>
                  {selectedVersion !== "v1" && selectedVersion !== "unknown" && <TableHead>Água</TableHead>}
                  {(selectedVersion === "v3" ||
                    selectedVersion === "v5" ||
                    (selectedVersion === "custom" && customHasAltitude)) && <TableHead>Altitude</TableHead>}
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {maps.map((map, index) => (
                  <TableRow key={index} className={map.modified ? "bg-amber-500/10" : ""}>
                    <TableCell>{map.name}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        value={map.width}
                        onChange={(e) => updateMapProperty(index, "width", toSafeInt(e.target.value))}
                        className="w-20 h-8"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        value={map.height}
                        onChange={(e) => updateMapProperty(index, "height", toSafeInt(e.target.value))}
                        className="w-20 h-8"
                      />
                    </TableCell>
                    <TableCell>{formatSize(map.size)}</TableCell>
                    {selectedVersion !== "v1" && selectedVersion !== "unknown" && (
                      <TableCell>
                        <Input
                          type="number"
                          value={map.waterCells || 0}
                          onChange={(e) => updateMapProperty(index, "waterCells", toSafeInt(e.target.value))}
                          className="w-20 h-8"
                        />
                      </TableCell>
                    )}
                    {(selectedVersion === "v3" ||
                      selectedVersion === "v5" ||
                      (selectedVersion === "custom" && customHasAltitude)) && (
                      <TableCell>
                        <Input
                          type="number"
                          value={map.altitude || 0}
                          onChange={(e) => updateMapProperty(index, "altitude", toSafeInt(e.target.value))}
                          className="w-20 h-8"
                        />
                      </TableCell>
                    )}
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedMap(index)}>
                        Editar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <Card className="theme-card">
            <CardContent className="flex flex-col items-center justify-center py-10">
              <p className="text-center text-muted-foreground mb-4">Nenhum arquivo map_cache.dat carregado.</p>
              <Button onClick={() => fileInputRef.current?.click()} variant="outline">
                <Upload className="h-4 w-4 mr-2" /> Carregar arquivo
              </Button>
            </CardContent>
          </Card>
        )}
      </TabsContent>

      <TabsContent value="version" className="space-y-4">
        <Card className="theme-card">
          <CardContent className="pt-6">
            <h3 className="text-lg font-medium mb-4">Versão do MapCache</h3>

            {detectedVersion !== "unknown" ? (
              <Alert className="mb-4 bg-green-950/20 border-green-800">
                <Info className="h-4 w-4" />
                <AlertTitle>Versão detectada automaticamente</AlertTitle>
                <AlertDescription>
                  Foi detectada a versão <strong>{versionInfo[detectedVersion].name}</strong> do arquivo map_cache.dat.
                  <div className="text-sm mt-1">{versionInfo[detectedVersion].description}</div>
                </AlertDescription>
              </Alert>
            ) : (
              <Alert className="mb-4 bg-amber-950/20 border-amber-800">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Versão não detectada</AlertTitle>
                <AlertDescription>
                  Não foi possível detectar automaticamente a versão do arquivo. Por favor, selecione manualmente.
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-4 mt-6">
              <div className="space-y-2">
                <Label htmlFor="version-select">Selecione a versão do arquivo:</Label>
                <Select value={selectedVersion} onValueChange={(value) => setSelectedVersion(value as MapCacheVersion)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a versão" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(versionInfo).map(
                      ([version, info]) =>
                        version !== "unknown" && (
                          <SelectItem key={version} value={version}>
                            {info.name} - {info.description}
                          </SelectItem>
                        ),
                    )}
                  </SelectContent>
                </Select>
              </div>

              {selectedVersion === "custom" && (
                <div className="space-y-4 mt-4 p-4 border rounded-md">
                  <h4 className="text-md font-medium">Configurações personalizadas</h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="custom-header-size">Tamanho do cabeçalho (bytes)</Label>
                      <Input
                        id="custom-header-size"
                        type="number"
                        value={customHeaderSize}
                        onChange={(e) => setCustomHeaderSize(Number(e.target.value))}
                        min={0}
                        max={100}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="custom-map-count">Número de mapas (se conhecido)</Label>
                      <Input
                        id="custom-map-count"
                        type="number"
                        value={customMapCount}
                        onChange={(e) => setCustomMapCount(Number(e.target.value))}
                        min={0}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="custom-entry-size">Tamanho do cabeçalho de cada mapa (bytes)</Label>
                      <Input
                        id="custom-entry-size"
                        type="number"
                        value={customMapEntrySize}
                        onChange={(e) => setCustomMapEntrySize(Number(e.target.value))}
                        min={18}
                        max={100}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2 mt-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="custom-water-cells"
                        checked={customHasWaterCells}
                        onCheckedChange={(checked) => setCustomHasWaterCells(!!checked)}
                      />
                      <Label htmlFor="custom-water-cells">Incluir células de água (4 bytes)</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="custom-altitude"
                        checked={customHasAltitude}
                        onCheckedChange={(checked) => setCustomHasAltitude(!!checked)}
                      />
                      <Label htmlFor="custom-altitude">Incluir altitude (4 bytes)</Label>
                    </div>
                  </div>

                  <Alert className="mt-4 bg-blue-950/20 border-blue-800">
                    <HelpCircle className="h-4 w-4" />
                    <AlertTitle>Dica</AlertTitle>
                    <AlertDescription>
                      Use a visualização hexadecimal para analisar a estrutura do arquivo e ajustar estas configurações.
                    </AlertDescription>
                  </Alert>
                </div>
              )}

              <div className="space-y-2 mt-6">
                <h4 className="text-md font-medium">Detalhes da versão selecionada:</h4>
                <div className="bg-card p-4 rounded-md border">
                  <p>
                    <strong>Nome:</strong> {versionInfo[selectedVersion].name}
                  </p>
                  <p>
                    <strong>Descrição:</strong> {versionInfo[selectedVersion].description}
                  </p>
                  <p>
                    <strong>Tamanho do cabeçalho:</strong>{" "}
                    {selectedVersion === "custom" ? customHeaderSize : versionInfo[selectedVersion].headerSize} bytes
                  </p>
                  <p>
                    <strong>Tamanho do cabeçalho de cada mapa:</strong>{" "}
                    {selectedVersion === "custom"
                      ? customMapEntrySize
                      : versionInfo[selectedVersion].mapEntryHeaderSize}{" "}
                    bytes
                  </p>
                  <p>
                    <strong>Suporte a células de água:</strong>{" "}
                    {selectedVersion === "custom"
                      ? customHasWaterCells
                        ? "Sim"
                        : "Não"
                      : versionInfo[selectedVersion].hasWaterCells
                        ? "Sim"
                        : "Não"}
                  </p>
                  <p>
                    <strong>Suporte a altitude:</strong>{" "}
                    {selectedVersion === "custom"
                      ? customHasAltitude
                        ? "Sim"
                        : "Não"
                      : versionInfo[selectedVersion].hasAltitude
                        ? "Sim"
                        : "Não"}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="hex" className="space-y-4">
        <Card className="theme-card">
          <CardContent className="pt-6">
            <h3 className="text-lg font-medium mb-4">Visualização Hexadecimal</h3>

            {hexView ? (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground mb-2">
                  Primeiros 256 bytes do arquivo (útil para análise de formato):
                </p>
                <div className="bg-slate-950 p-4 rounded-md overflow-x-auto">
                  <pre className="text-xs font-mono text-green-400 whitespace-pre">{hexView}</pre>
                </div>

                <Alert className="mt-4 bg-blue-950/20 border-blue-800">
                  <FileSearch className="h-4 w-4" />
                  <AlertTitle>Análise de formato</AlertTitle>
                  <AlertDescription>
                    Use esta visualização para identificar a estrutura do arquivo. Os primeiros bytes geralmente contêm
                    o número de mapas ou a versão do formato.
                  </AlertDescription>
                </Alert>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10">
                <p className="text-center text-muted-foreground mb-4">Nenhum arquivo carregado para visualização.</p>
                <Button onClick={() => fileInputRef.current?.click()} variant="outline">
                  <Upload className="h-4 w-4 mr-2" /> Carregar arquivo
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="info" className="space-y-4">
        <Card className="theme-card">
          <CardContent className="pt-6">
            <h3 className="text-lg font-medium mb-4">Sobre o MapCache Editor</h3>
            <p className="mb-4">
              Esta ferramenta permite editar arquivos map_cache.dat do rAthena, que contêm informações sobre os mapas do
              servidor.
            </p>

            <h4 className="text-md font-medium mb-2">Funcionalidades:</h4>
            <ul className="list-disc pl-5 space-y-1 mb-4">
              <li>Detecção automática da versão do arquivo map_cache.dat</li>
              <li>Suporte a múltiplas versões do formato (v1 até v5)</li>
              <li>Formato personalizado para arquivos não reconhecidos</li>
              <li>Visualização hexadecimal para análise de formato</li>
              <li>Carregar e visualizar mapas do arquivo map_cache.dat</li>
              <li>Editar propriedades dos mapas (largura, altura, células de água, altitude)</li>
              <li>Salvar as alterações em um novo arquivo map_cache.dat</li>
            </ul>

            <h4 className="text-md font-medium mb-2">Como usar:</h4>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Carregue um arquivo map_cache.dat existente</li>
              <li>Verifique se a versão foi detectada corretamente</li>
              <li>Se necessário, use o formato personalizado para configurar manualmente</li>
              <li>Edite as propriedades dos mapas conforme necessário</li>
              <li>Baixe o arquivo modificado</li>
              <li>Substitua o arquivo original no seu servidor</li>
            </ol>

            <h4 className="text-md font-medium mt-4 mb-2">Versões suportadas:</h4>
            <div className="space-y-2">
              {Object.entries(versionInfo).map(
                ([version, info]) =>
                  version !== "unknown" &&
                  version !== "custom" && (
                    <div key={version} className="bg-card p-3 rounded-md border">
                      <p className="font-medium">{info.name}</p>
                      <p className="text-sm text-muted-foreground">{info.description}</p>
                    </div>
                  ),
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
