"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { FileDown, Upload } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import JSZip from "jszip"
import FileSaver from "file-saver"

export function LoginImageCutter() {
  const { toast } = useToast()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Nomes dos arquivos de saída
  const fileNames = [
    "t_¹è°æ1-1",
    "t_¹è°æ1-2",
    "t_¹è°æ1-3",
    "t_¹è°æ1-4",
    "t_¹è°æ2-1",
    "t_¹è°æ2-2",
    "t_¹è°æ2-3",
    "t_¹è°æ2-4",
    "t_¹è°æ3-1",
    "t_¹è°æ3-2",
    "t_¹è°æ3-3",
    "t_¹è°æ3-4",
  ]

  // Limpar a imagem quando o componente for desmontado
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Verificar se é uma imagem
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Erro",
        description: "Por favor, selecione um arquivo de imagem válido.",
        variant: "destructive",
      })
      return
    }

    // Criar URL para preview
    const url = URL.createObjectURL(file)
    setSelectedFile(file)
    setPreviewUrl(url)
  }

  const processImage = async () => {
    if (!selectedFile || !canvasRef.current) {
      toast({
        title: "Erro",
        description: "Nenhuma imagem selecionada.",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)

    try {
      const image = new Image()
      image.crossOrigin = "anonymous"
      image.src = previewUrl as string

      await new Promise((resolve) => {
        image.onload = resolve
      })

      const canvas = canvasRef.current
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        throw new Error("Não foi possível obter o contexto do canvas")
      }

      // Definir dimensões do canvas para corresponder à imagem
      canvas.width = image.width
      canvas.height = image.height

      // Desenhar a imagem no canvas
      ctx.drawImage(image, 0, 0)

      // Calcular dimensões de cada parte
      const partWidth = Math.floor(image.width / 4)
      const partHeight = Math.floor(image.height / 3)

      // Criar um zip para armazenar as imagens
      const zip = new JSZip()

      // Cortar a imagem em 12 partes (4x3 grid)
      let fileIndex = 0
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 4; x++) {
          // Criar um novo canvas para cada parte
          const partCanvas = document.createElement("canvas")
          partCanvas.width = partWidth
          partCanvas.height = partHeight
          const partCtx = partCanvas.getContext("2d")

          if (partCtx) {
            // Desenhar a parte da imagem no novo canvas
            partCtx.drawImage(image, x * partWidth, y * partHeight, partWidth, partHeight, 0, 0, partWidth, partHeight)

            // Converter para BMP e adicionar ao zip
            const fileName = fileNames[fileIndex] + ".bmp"

            // Converter para blob
            const blob = await new Promise<Blob>((resolve) => {
              partCanvas.toBlob((b) => resolve(b!), "image/bmp")
            })

            // Adicionar ao zip
            zip.file(fileName, blob)
            fileIndex++
          }
        }
      }

      // Gerar o arquivo zip
      const content = await zip.generateAsync({ type: "blob" })
      FileSaver.saveAs(content, "login_screen_parts.zip")

      toast({
        title: "Sucesso!",
        description: "Imagem recortada com sucesso. Baixando arquivo zip...",
      })
    } catch (error) {
      console.error("Erro ao processar imagem:", error)
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao processar a imagem.",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Imagem de Login</Label>
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6 flex flex-col items-center">
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            <Button onClick={triggerFileInput} variant="outline" className="mb-4">
              <Upload className="h-4 w-4 mr-2" /> Selecionar Imagem
            </Button>

            {previewUrl && (
              <div className="w-full overflow-hidden rounded-md">
                <img
                  src={previewUrl || "/placeholder.svg"}
                  alt="Preview"
                  className="w-full h-auto max-h-[300px] object-contain"
                />
              </div>
            )}

            <canvas ref={canvasRef} className="hidden" />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="bg-slate-800 border border-slate-700 rounded-md p-4">
          <h3 className="text-lg font-medium mb-2">Instruções</h3>
          <ul className="list-disc pl-5 space-y-1 text-gray-300">
            <li>Selecione uma imagem de login (preferencialmente BMP)</li>
            <li>A imagem será recortada em 12 partes iguais</li>
            <li>Os arquivos serão nomeados conforme o padrão do cliente Ragnarok</li>
            <li>Você receberá um arquivo ZIP com todas as partes</li>
            <li>Coloque os arquivos na pasta "data" do seu cliente</li>
          </ul>
        </div>

        <Button onClick={processImage} className="w-full" disabled={!selectedFile || isProcessing}>
          <FileDown className="h-4 w-4 mr-2" />
          {isProcessing ? "Processando..." : "Recortar e Baixar"}
        </Button>
      </div>
    </div>
  )
}
