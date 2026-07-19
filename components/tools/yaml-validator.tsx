"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { CheckCircle, XCircle, FileText, Upload, Download, Copy, Trash2, Zap, Bug } from "lucide-react"

type ValidationResult = {
  isValid: boolean
  error?: {
    message: string
    line?: number
    column?: number
  }
}

interface YamlLine {
  lineNumber: number
  originalLine: string
  trimmedLine: string
  indent: number
  type: "empty" | "comment" | "list_item" | "mapping" | "scalar"
  key?: string
  value?: string
  isMultilineContent?: boolean
}

interface DebugInfo {
  step: string
  lineNumber: number
  originalLine: string
  fixedLine: string
  reason: string
  isCorrect: boolean
}

export function YamlValidator() {
  const { toast } = useToast()
  const [yamlInput, setYamlInput] = useState(`# Exemplo de YAML válido
  - Id: 32662
    AegisName: Armadura_3RD
    Name: Armadura 3rd
    Type: Shadowgear
    Buy: 0
    Weight: 0
    Trade:
      NoSell: true
      NoDrop: true
    Locations:
      Shadow_Armor: true
    EquipLevelMin: 1
    Refineable: false
    Script: |
      changebase roclass(eaclass()|EAJL_THIRD);
    UnEquipScript: |
      changebase Class;`)

  const [validationResult, setValidationResult] = useState<ValidationResult>({ isValid: true })
  const [isValidating, setIsValidating] = useState(false)
  const [isFixing, setIsFixing] = useState(false)
  const [debugMode, setDebugMode] = useState(false)
  const [debugInfo, setDebugInfo] = useState<DebugInfo[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [validationType, setValidationType] = useState<"general" | "rathena-item">("general")

  const parseYamlLines = useCallback((yamlText: string): YamlLine[] => {
    const lines = yamlText.split("\n")
    const parsedLines: YamlLine[] = []

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const trimmedLine = line.trim()
      const indent = line.length - line.trimStart().length

      let type: YamlLine["type"] = "scalar"
      let key: string | undefined
      let value: string | undefined
      let isMultilineContent = false

      if (!trimmedLine) {
        type = "empty"
      } else if (trimmedLine.startsWith("#")) {
        type = "comment"
      } else if (trimmedLine.startsWith("-")) {
        type = "list_item"
        const afterDash = trimmedLine.substring(1).trim()
        if (afterDash.includes(":")) {
          const colonIndex = afterDash.indexOf(":")
          key = afterDash.substring(0, colonIndex).trim()
          value = afterDash.substring(colonIndex + 1).trim() || undefined
        }
      } else if (trimmedLine.includes(":")) {
        type = "mapping"
        const colonIndex = trimmedLine.indexOf(":")
        key = trimmedLine.substring(0, colonIndex).trim()
        value = trimmedLine.substring(colonIndex + 1).trim() || undefined
      } else {
        // Check if this is content for a multiline string
        if (i > 0) {
          const prevLine = parsedLines[i - 1]
          if ((prevLine && prevLine.value === "|") || prevLine?.value === ">") {
            isMultilineContent = true
          }
        }
      }

      parsedLines.push({
        lineNumber: i + 1,
        originalLine: line,
        trimmedLine,
        indent,
        type,
        key,
        value,
        isMultilineContent,
      })
    }

    return parsedLines
  }, [])

  const validateYamlStructure = useCallback((lines: YamlLine[]): ValidationResult => {
    const indentStack: number[] = [0]
    let currentListIndent = -1
    let insideListItem = false

    for (const line of lines) {
      if (line.type === "empty" || line.type === "comment") continue

      // Check for tabs
      if (line.originalLine.includes("\t")) {
        return {
          isValid: false,
          error: {
            message: "Tabs não são permitidos em YAML. Use espaços para indentação.",
            line: line.lineNumber,
            column: line.originalLine.indexOf("\t") + 1,
          },
        }
      }

      // Check indentation consistency (must be even)
      if (line.indent % 2 !== 0) {
        return {
          isValid: false,
          error: {
            message: "Indentação deve ser múltiplos de 2 espaços.",
            line: line.lineNumber,
            column: 1,
          },
        }
      }

      // Handle list items
      if (line.type === "list_item") {
        // List items should start at column 2 (2 spaces)
        if (line.indent !== 2) {
          return {
            isValid: false,
            error: {
              message: `Itens de lista devem começar com 2 espaços. Encontrado ${line.indent}.`,
              line: line.lineNumber,
              column: 1,
            },
          }
        }
        currentListIndent = 2
        insideListItem = true
        continue
      }

      // Handle mappings
      if (line.type === "mapping") {
        if (!line.key) {
          return {
            isValid: false,
            error: {
              message: "Chave vazia não é permitida.",
              line: line.lineNumber,
              column: 1,
            },
          }
        }

        let expectedIndent = 0

        if (insideListItem) {
          // Properties inside list items should be 4 spaces from start
          expectedIndent = 4

          // Check for nested properties
          if (line.indent > 4) {
            // This should be a nested property (like Trade: -> NoSell:)
            const nestingLevel = (line.indent - 4) / 2
            if (nestingLevel !== Math.floor(nestingLevel)) {
              return {
                isValid: false,
                error: {
                  message: `Indentação de propriedade aninhada incorreta. Esperado múltiplos de 2 a partir de 4.`,
                  line: line.lineNumber,
                  column: 1,
                },
              }
            }
            expectedIndent = 4 + nestingLevel * 2
          }
        }

        if (line.indent !== expectedIndent) {
          return {
            isValid: false,
            error: {
              message: `Indentação incorreta. Esperado ${expectedIndent} espaços, encontrado ${line.indent}.`,
              line: line.lineNumber,
              column: 1,
            },
          }
        }
      }

      // Handle multiline content
      if (line.isMultilineContent) {
        // Content should be indented 2 spaces from the key that has |
        const expectedIndent = 6 // 4 (property) + 2 (content)
        if (line.indent !== expectedIndent) {
          return {
            isValid: false,
            error: {
              message: `Conteúdo de script deve ter 6 espaços de indentação. Encontrado ${line.indent}.`,
              line: line.lineNumber,
              column: 1,
            },
          }
        }
      }
    }

    return { isValid: true }
  }, [])

  const validateYaml = useCallback(
    (yamlText: string) => {
      setIsValidating(true)

      try {
        const lines = parseYamlLines(yamlText)
        const structureResult = validateYamlStructure(lines)

        if (!structureResult.isValid) {
          setValidationResult(structureResult)
          setIsValidating(false)
          return
        }

        setValidationResult({ isValid: true })
      } catch (error) {
        setValidationResult({
          isValid: false,
          error: {
            message: "Erro de sintaxe YAML detectado.",
            line: 1,
            column: 1,
          },
        })
      }

      setIsValidating(false)
    },
    [parseYamlLines, validateYamlStructure],
  )

  const smartAutoFix = useCallback(
    (yamlText: string): { fixedYaml: string; debugInfo: DebugInfo[] } => {
      const lines = parseYamlLines(yamlText)
      const fixedLines: string[] = []
      const debugLog: DebugInfo[] = []

      let insideListItem = false

      for (const line of lines) {
        let fixedLine = line.originalLine
        let isCorrect = true
        let reason = "Linha preservada - já está correta"

        // Preserve empty lines and comments
        if (line.type === "empty" || line.type === "comment") {
          fixedLines.push(fixedLine)
          debugLog.push({
            step: "PRESERVED",
            lineNumber: line.lineNumber,
            originalLine: line.originalLine,
            fixedLine,
            reason: "Linha vazia ou comentário - preservada",
            isCorrect: true,
          })
          continue
        }

        // Fix tabs
        if (line.originalLine.includes("\t")) {
          fixedLine = line.originalLine.replace(/\t/g, "  ")
          isCorrect = false
          reason = "Tabs substituídas por espaços"
        }

        // Handle list items
        if (line.type === "list_item") {
          insideListItem = true
          const expectedIndent = 2

          if (line.indent !== expectedIndent) {
            // Fix list item indentation
            const spacing = " ".repeat(expectedIndent)
            fixedLine = `${spacing}- ${line.key || ""}${line.value ? `: ${line.value}` : ""}`
            isCorrect = false
            reason = `Item de lista corrigido para ${expectedIndent} espaços (era ${line.indent})`
          }

          fixedLines.push(fixedLine)
          debugLog.push({
            step: "LIST_ITEM",
            lineNumber: line.lineNumber,
            originalLine: line.originalLine,
            fixedLine,
            reason,
            isCorrect,
          })
          continue
        }

        // Handle mappings
        if (line.type === "mapping") {
          let expectedIndent = 0

          if (insideListItem) {
            expectedIndent = 4

            // Check for nested properties
            if (line.indent > 4) {
              const nestingLevel = Math.round((line.indent - 4) / 2)
              expectedIndent = 4 + nestingLevel * 2
            }
          }

          if (line.indent !== expectedIndent) {
            // Fix mapping indentation
            const spacing = " ".repeat(expectedIndent)
            fixedLine = `${spacing}${line.key}:${line.value ? ` ${line.value}` : ""}`
            isCorrect = false
            reason = `Propriedade corrigida para ${expectedIndent} espaços (era ${line.indent})`
          }

          fixedLines.push(fixedLine)
          debugLog.push({
            step: "MAPPING",
            lineNumber: line.lineNumber,
            originalLine: line.originalLine,
            fixedLine,
            reason,
            isCorrect,
          })
          continue
        }

        // Handle multiline content
        if (line.isMultilineContent) {
          const expectedIndent = 6

          if (line.indent !== expectedIndent) {
            const spacing = " ".repeat(expectedIndent)
            fixedLine = `${spacing}${line.trimmedLine}`
            isCorrect = false
            reason = `Conteúdo de script corrigido para ${expectedIndent} espaços (era ${line.indent})`
          }

          fixedLines.push(fixedLine)
          debugLog.push({
            step: "MULTILINE",
            lineNumber: line.lineNumber,
            originalLine: line.originalLine,
            fixedLine,
            reason,
            isCorrect,
          })
          continue
        }

        // Default: preserve line
        fixedLines.push(fixedLine)
        debugLog.push({
          step: "DEFAULT",
          lineNumber: line.lineNumber,
          originalLine: line.originalLine,
          fixedLine,
          reason,
          isCorrect,
        })
      }

      return {
        fixedYaml: fixedLines.join("\n"),
        debugInfo: debugLog,
      }
    },
    [parseYamlLines],
  )

  const handleSmartAutoFix = useCallback(async () => {
    setIsFixing(true)
    setDebugInfo([])

    try {
      await new Promise((resolve) => setTimeout(resolve, 500))

      const result = smartAutoFix(yamlInput)
      setYamlInput(result.fixedYaml)
      setDebugInfo(result.debugInfo)

      setTimeout(() => {
        validateYaml(result.fixedYaml)
        setIsFixing(false)

        const fixedCount = result.debugInfo.filter((d) => !d.isCorrect).length
        toast({
          title: "YAML Corrigido! ✨",
          description: `${fixedCount} linhas foram corrigidas automaticamente.`,
        })
      }, 100)
    } catch (error) {
      setIsFixing(false)
      toast({
        title: "Erro na Correção",
        description: "Não foi possível corrigir automaticamente.",
        variant: "destructive",
      })
    }
  }, [yamlInput, smartAutoFix, validateYaml, toast])

  const handleYamlChange = useCallback(
    (value: string) => {
      setYamlInput(value)
      validateYaml(value)
    },
    [validateYaml],
  )

  const handleFileImport = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        setYamlInput(content)
        validateYaml(content)

        toast({
          title: "Arquivo importado",
          description: `${file.name} foi carregado com sucesso.`,
        })
      }
      reader.readAsText(file)
    },
    [validateYaml, toast],
  )

  const handleExport = useCallback(() => {
    const blob = new Blob([yamlInput], { type: "text/yaml" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "validated.yml"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast({
      title: "Arquivo exportado",
      description: "YAML foi salvo como validated.yml",
    })
  }, [yamlInput, toast])

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(yamlInput)
    toast({
      title: "Copiado!",
      description: "YAML copiado para a área de transferência.",
    })
  }, [yamlInput, toast])

  const handleClear = useCallback(() => {
    setYamlInput("")
    setValidationResult({ isValid: true })
    setDebugInfo([])
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center">
          <FileText className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Validador YAML</h1>
          <p className="text-gray-600 dark:text-gray-400">A ferramenta YAML mais simples do mundo</p>
        </div>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400">
        Verifique rapidamente a sintaxe de Yet Another Markup Language em busca de erros. Validação específica para
        rAthena Item Database com correção automática inteligente.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Entrada YAML
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2 mb-4">
              <Button variant={debugMode ? "default" : "outline"} size="sm" onClick={() => setDebugMode(!debugMode)}>
                <Bug className="h-4 w-4 mr-1" />
                Debug {debugMode ? "ON" : "OFF"}
              </Button>
            </div>
            <div className="relative">
              <Textarea
                value={yamlInput}
                onChange={(e) => handleYamlChange(e.target.value)}
                placeholder="Cole seu código YAML aqui..."
                className="min-h-[400px] font-mono text-sm bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700"
              />
              {(isValidating || isFixing) && (
                <div className="absolute top-2 right-2">
                  <Badge variant="secondary">{isFixing ? "Corrigindo..." : "Validando..."}</Badge>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1"
              >
                <Upload className="h-4 w-4" />
                Importar arquivo
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                disabled={!yamlInput.trim()}
                className="flex items-center gap-1"
              >
                <Download className="h-4 w-4" />
                Salvar como...
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                disabled={!yamlInput.trim()}
                className="flex items-center gap-1"
              >
                <Copy className="h-4 w-4" />
                Copiar
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleClear}
                disabled={!yamlInput.trim()}
                className="flex items-center gap-1"
              >
                <Trash2 className="h-4 w-4" />
                Limpar
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleSmartAutoFix}
                disabled={!yamlInput.trim() || isFixing}
                className="flex items-center gap-1 bg-gradient-to-r from-green-50 to-blue-50 hover:from-green-100 hover:to-blue-100 dark:from-green-900/20 dark:to-blue-900/20 dark:hover:from-green-900/30 dark:hover:to-blue-900/30 border-green-200 dark:border-green-800"
              >
                <Zap className="h-4 w-4" />
                {isFixing ? "Corrigindo..." : "Correção Automática"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Status Section */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              {validationResult.isValid ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
              Status YAML
            </CardTitle>
          </CardHeader>
          <CardContent>
            {validationResult.isValid ? (
              <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                <AlertDescription className="text-green-800 dark:text-green-200">
                  <strong>✅ YAML Válido!</strong>
                  <br />
                  Estrutura rAthena Item Database correta.
                </AlertDescription>
              </Alert>
            ) : (
              <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
                <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                <AlertDescription className="text-red-800 dark:text-red-200">
                  <strong>❌ YAML Inválido</strong>
                  <br />
                  <strong>Erro encontrado:</strong>
                  <div className="mt-2 p-2 bg-red-100 dark:bg-red-900/30 rounded text-sm">
                    <strong>Erro:</strong> {validationResult.error?.message}
                    {validationResult.error?.line && (
                      <div className="mt-1">
                        <strong>Linha {validationResult.error.line}</strong>
                        {validationResult.error.column && (
                          <span>
                            , <strong>Coluna {validationResult.error.column}</strong>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="mt-3">
                    <Button
                      size="sm"
                      onClick={handleSmartAutoFix}
                      disabled={isFixing}
                      className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      {isFixing ? "Corrigindo..." : "Corrigir Automaticamente"}
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <div className="mt-6 space-y-4">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Linhas:</span>
                <span>{yamlInput.split("\n").length}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Caracteres:</span>
                <span>{yamlInput.length}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Tamanho:</span>
                <span>{new Blob([yamlInput]).size} bytes</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                disabled={!yamlInput.trim()}
                className="flex items-center gap-1"
              >
                <Copy className="h-4 w-4" />
                Copiar
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                disabled={!yamlInput.trim()}
                className="flex items-center gap-1"
              >
                <Download className="h-4 w-4" />
                Salvar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Debug Section */}
      {debugMode && debugInfo.length > 0 && (
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Bug className="h-5 w-5" />
              Debug da Correção ({debugInfo.filter((d) => !d.isCorrect).length} correções aplicadas)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {debugInfo.map((debug, index) => (
                <div
                  key={index}
                  className={`p-2 rounded border text-xs font-mono ${
                    debug.isCorrect
                      ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                      : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs">
                      L{debug.lineNumber}
                    </Badge>
                    <Badge variant={debug.isCorrect ? "secondary" : "destructive"} className="text-xs">
                      {debug.step}
                    </Badge>
                    <Badge variant={debug.isCorrect ? "default" : "outline"} className="text-xs">
                      {debug.isCorrect ? "✅ OK" : "🔧 FIXED"}
                    </Badge>
                  </div>
                  <div className="text-gray-600 dark:text-gray-400 mb-1">{debug.reason}</div>
                  {!debug.isCorrect && (
                    <div className="space-y-1">
                      <div className="text-red-600 dark:text-red-400">- {JSON.stringify(debug.originalLine)}</div>
                      <div className="text-green-600 dark:text-green-400">+ {JSON.stringify(debug.fixedLine)}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <input ref={fileInputRef} type="file" accept=".yml,.yaml,.txt" onChange={handleFileImport} className="hidden" />
    </div>
  )
}
