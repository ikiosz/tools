"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Plus, Save, FileText } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useTheme } from "next-themes"

type CsvRow = {
  id: string
  text: string
}

export function CsvConverter() {
  const { theme } = useTheme()
  const { toast } = useToast()
  const [csvData, setCsvData] = useState<CsvRow[]>([])
  const [fileName, setFileName] = useState<string>("msgstringtable.csv")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      setFileName(file.name)

      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string
          const parsedData = parseCsv(content)
          setCsvData(parsedData)

          toast({
            title: "Arquivo carregado com sucesso",
            description: `${parsedData.length} linhas encontradas.`,
          })
        } catch (error) {
          toast({
            title: "Erro ao processar o arquivo CSV",
            description: "Ocorreu um erro ao ler o arquivo.",
            variant: "destructive",
          })
        }
      }
      reader.readAsText(file)
    },
    [toast],
  )

  const parseCsv = (csvText: string): CsvRow[] => {
    const lines = csvText.split("\n")
    const data: CsvRow[] = []

    for (let i = 0; i < lines.length; i++) {
      if (!lines[i].trim()) continue

      const values = lines[i].split(",")
      if (values && values.length >= 2) {
        const id = values[0].trim()
        const text = values.slice(1).join(",").trim()

        // Try to decode the text if it appears to be Base64 encoded
        let decodedText = text
        try {
          if (/^[A-Za-z0-9+/=]+$/.test(text)) {
            decodedText = decodeURIComponent(escape(atob(text)))
          }
        } catch (e) {
          // If decoding fails, use the original text
          decodedText = text
        }

        data.push({ id, text: decodedText })
      }
    }
    return data
  }

  const handleTextChange = useCallback((index: number, newText: string) => {
    setCsvData((prevData) => {
      const newData = [...prevData]
      newData[index] = { ...newData[index], text: newText }
      return newData
    })
  }, [])

  const handleIdChange = useCallback((index: number, newId: string) => {
    setCsvData((prevData) => {
      const newData = [...prevData]
      newData[index] = { ...newData[index], id: newId }
      return newData
    })
  }, [])

  const addRow = useCallback(() => {
    setCsvData((prevData) => [...prevData, { id: "", text: "" }])
  }, [])

  const downloadCsv = useCallback(() => {
    // When saving, we need to encode the text values back to Base64
    const csvContent = csvData
      .map((row) => {
        let outputText = row.text

        // Only encode if the ID is in Base64 format (indicating we should encode the text too)
        if (/^[A-Za-z0-9+/=]+$/.test(row.id)) {
          try {
            outputText = btoa(unescape(encodeURIComponent(row.text)))
          } catch (e) {
            console.error("Error encoding text:", e)
          }
        }

        return `${row.id},${outputText}`
      })
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast({
      title: "Download iniciado",
      description: "Arquivo CSV está sendo baixado.",
    })
  }, [csvData, fileName, toast])

  return (
    <div className="space-y-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg p-6">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center">
          <FileText className="h-5 w-5 text-white" />
        </div>
        <h1 className="text-2xl font-bold">RO msgstringtable.csv Editor</h1>
      </div>
      <p className="text-gray-600 dark:text-gray-400">Editor de MSG</p>

      <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex-1 min-w-[300px] flex items-center space-x-2 bg-gray-100 dark:bg-gray-800 p-2 rounded-md border border-gray-200 dark:border-gray-700">
          <Button
            variant="ghost"
            className="bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white"
            onClick={() => fileInputRef.current?.click()}
          >
            Escolher arquivo
          </Button>
          <span className="text-gray-700 dark:text-gray-300">{fileName}</span>
        </div>

        <Button
          className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
          onClick={addRow}
          disabled={csvData.length === 0}
        >
          <Plus className="h-4 w-4" /> Add Row
        </Button>

        <Button
          className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
          onClick={downloadCsv}
          disabled={csvData.length === 0}
        >
          <Save className="h-4 w-4" /> Save
        </Button>
      </div>

      {csvData.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800/50">
          <FileText className="h-12 w-12 mx-auto text-gray-400 dark:text-gray-600 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">Nenhum arquivo carregado</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
            Selecione um arquivo CSV para começar a edição
          </p>
        </div>
      ) : (
        <div className="border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-100 dark:bg-gray-800">
              <TableRow>
                <TableHead className="w-[40%] font-bold text-gray-700 dark:text-gray-300">ID</TableHead>
                <TableHead className="font-bold text-gray-700 dark:text-gray-300">Text</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {csvData.map((row, index) => (
                <TableRow key={index} className="border-b border-gray-200 dark:border-gray-700">
                  <TableCell className="p-0">
                    <Input
                      value={row.id}
                      onChange={(e) => handleIdChange(index, e.target.value)}
                      className="bg-white dark:bg-gray-800 border-0 focus:ring-0 text-gray-900 dark:text-white"
                    />
                  </TableCell>
                  <TableCell className="p-0">
                    <Input
                      value={row.text}
                      onChange={(e) => handleTextChange(index, e.target.value)}
                      className="bg-white dark:bg-gray-800 border-0 focus:ring-0 text-gray-900 dark:text-white"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />
    </div>
  )
}
