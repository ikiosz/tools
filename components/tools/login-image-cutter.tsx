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

  // Função para converter canvas para BMP de 24 bits
  const canvasToBMP24 = async (canvas: HTMLCanvasElement): Promise<Blob> => {
    const width = canvas.width
    const height = canvas.height
    const context = canvas.getContext("2d")!
    const imageData = context.getImageData(0, 0, width, height)
    const data = imageData.data

    // Tamanho do cabeçalho BMP
    const headerSize = 54
    // Cada linha deve ser múltipla de 4 bytes (32 bits)
    const rowSize = Math.floor((24 * width + 31) / 32) * 4
    const pixelArraySize = rowSize * height
    const fileSize = headerSize + pixelArraySize

    const buffer = new ArrayBuffer(fileSize)
    const view = new DataView(buffer)

    // BMP Header (14 bytes)
    view.setUint8(0, 0x42) // 'B'
    view.setUint8(1, 0x4d) // 'M'
    view.setUint32(2, fileSize, true) // Tamanho do arquivo
    view.setUint16(6, 0, true) // Reservado
    view.setUint16(8, 0, true) // Reservado
    view.setUint32(10, headerSize, true) // Offset para os dados de pixel

    // DIB Header (40 bytes)
    view.setUint32(14, 40, true) // Tamanho do cabeçalho DIB
    view.setInt32(18, width, true) // Largura
    view.setInt32(22, -height, true) // Altura (negativo para orientação de cima para baixo)
    view.setUint16(26, 1, true) // Planos de cores
    view.setUint16(28, 24, true) // Bits por pixel (24 bits)
    view.setUint32(30, 0, true) // Sem compressão
    view.setUint32(34, pixelArraySize, true) // Tamanho dos dados de pixel
    view.setInt32(38, 2835, true) // Resolução horizontal (72 dpi)
    view.setInt32(42, 2835, true) // Resolução vertical (72 dpi)
    view.setUint32(46, 0, true) // Cores na paleta
    view.setUint32(50, 0, true) // Todas as cores são importantes

    // Dados de pixel (formato BGR)
    let offset = headerSize
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const pixelOffset = (y * width + x) * 4
        view.setUint8(offset++, data[pixelOffset + 2]) // B
        view.setUint8(offset++, data[pixelOffset + 1]) // G
        view.setUint8(offset++, data[pixelOffset]) // R
      }

      // Padding para garantir que cada linha seja múltipla de 4 bytes
      while (offset % 4 !== 0) {
        view.setUint8(offset++, 0)
      }
    }

    return new Blob([buffer], { type: "image/bmp" })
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

            // Nome do arquivo
            const fileName = fileNames[fileIndex] + ".bmp"

            // Converter para BMP de 24 bits
            const bmpBlob = await canvasToBMP24(partCanvas)

            // Adicionar ao zip
            zip.file(fileName, bmpBlob)
            fileIndex++
          }
        }
      }

      // Gerar o arquivo zip
      const content = await zip.generateAsync({ type: "blob" })
      FileSaver.saveAs(content, "login_screen_parts.zip")

      toast({
        title: "Sucesso!",
        description: "Imagem recortada com sucesso. Baixando arquivo zip com BMP 24 bits...",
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
            <li>Selecione uma imagem de login (qualquer formato de imagem)</li>
            <li>A imagem será recortada em 12 partes iguais</li>
            <li>Os arquivos serão salvos em formato BMP de 24 bits</li>
            <li>Os arquivos serão nomeados conforme o padrão do cliente Ragnarok</li>
            <li>Você receberá um arquivo ZIP com todas as partes</li>
            <li>Coloque os arquivos na pasta "data" do seu cliente</li>
          </ul>
        </div>

        <Button onClick={processImage} className="w-full" disabled={!selectedFile || isProcessing}>
          <FileDown className="h-4 w-4 mr-2" />
          {isProcessing ? "Processando..." : "Recortar e Baixar (BMP 24 bits)"}
        </Button>
      </div>
    </div>
  )
}
