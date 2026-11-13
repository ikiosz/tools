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
  const canvasToBMP24 = (canvas: HTMLCanvasElement): Blob => {
    const width = canvas.width
    const height = canvas.height
    const imageData = canvas.getContext("2d")!.getImageData(0, 0, width, height)
    const data = imageData.data

    // Calcular o tamanho da linha em bytes (cada pixel = 3 bytes em 24-bit BMP)
    // Cada linha deve ser alinhada em múltiplos de 4 bytes
    const bytesPerRow = width * 3
    const paddingBytes = (4 - (bytesPerRow % 4)) % 4
    const rowSizeWithPadding = bytesPerRow + paddingBytes

    // Tamanho total do arquivo
    const fileSize = 54 + height * rowSizeWithPadding // 54 bytes para os cabeçalhos

    // Criar o array de bytes para o arquivo BMP
    const bmpData = new Uint8Array(fileSize)

    // Cabeçalho BMP (14 bytes)
    bmpData[0] = 0x42 // 'B'
    bmpData[1] = 0x4d // 'M'

    // Tamanho do arquivo (4 bytes, little-endian)
    bmpData[2] = fileSize & 0xff
    bmpData[3] = (fileSize >> 8) & 0xff
    bmpData[4] = (fileSize >> 16) & 0xff
    bmpData[5] = (fileSize >> 24) & 0xff

    // Reservado (4 bytes)
    bmpData[6] = 0
    bmpData[7] = 0
    bmpData[8] = 0
    bmpData[9] = 0

    // Offset para os dados de pixel (4 bytes)
    bmpData[10] = 54 // 14 + 40 = 54 bytes
    bmpData[11] = 0
    bmpData[12] = 0
    bmpData[13] = 0

    // Cabeçalho DIB (40 bytes)
    bmpData[14] = 40 // Tamanho do cabeçalho DIB
    bmpData[15] = 0
    bmpData[16] = 0
    bmpData[17] = 0

    // Largura (4 bytes)
    bmpData[18] = width & 0xff
    bmpData[19] = (width >> 8) & 0xff
    bmpData[20] = (width >> 16) & 0xff
    bmpData[21] = (width >> 24) & 0xff

    // Altura (4 bytes) - BMP armazena as linhas de baixo para cima
    bmpData[22] = height & 0xff
    bmpData[23] = (height >> 8) & 0xff
    bmpData[24] = (height >> 16) & 0xff
    bmpData[25] = (height >> 24) & 0xff

    // Planos de cores (2 bytes)
    bmpData[26] = 1
    bmpData[27] = 0

    // Bits por pixel (2 bytes) - 24 bits
    bmpData[28] = 24
    bmpData[29] = 0

    // Compressão (4 bytes) - sem compressão
    bmpData[30] = 0
    bmpData[31] = 0
    bmpData[32] = 0
    bmpData[33] = 0

    // Tamanho dos dados de imagem (4 bytes)
    const imageSize = height * rowSizeWithPadding
    bmpData[34] = imageSize & 0xff
    bmpData[35] = (imageSize >> 8) & 0xff
    bmpData[36] = (imageSize >> 16) & 0xff
    bmpData[37] = (imageSize >> 24) & 0xff

    // Resolução horizontal (4 bytes) - 72 DPI = 2835 pixels/meter
    bmpData[38] = 0x13
    bmpData[39] = 0x0b
    bmpData[40] = 0
    bmpData[41] = 0

    // Resolução vertical (4 bytes) - 72 DPI = 2835 pixels/meter
    bmpData[42] = 0x13
    bmpData[43] = 0x0b
    bmpData[44] = 0
    bmpData[45] = 0

    // Cores na paleta (4 bytes) - 0 para 24 bits
    bmpData[46] = 0
    bmpData[47] = 0
    bmpData[48] = 0
    bmpData[49] = 0

    // Cores importantes (4 bytes) - todas são importantes
    bmpData[50] = 0
    bmpData[51] = 0
    bmpData[52] = 0
    bmpData[53] = 0

    // Dados de pixel - formato BGR (não RGB)
    let offset = 54 // Início dos dados de pixel

    // BMP armazena as linhas de baixo para cima
    for (let y = height - 1; y >= 0; y--) {
      for (let x = 0; x < width; x++) {
        const pixelIndex = (y * width + x) * 4

        // BGR (não RGB)
        bmpData[offset++] = data[pixelIndex + 2] // B
        bmpData[offset++] = data[pixelIndex + 1] // G
        bmpData[offset++] = data[pixelIndex] // R
      }

      // Adicionar padding para alinhar cada linha em múltiplos de 4 bytes
      for (let p = 0; p < paddingBytes; p++) {
        bmpData[offset++] = 0
      }
    }

    return new Blob([bmpData], { type: "image/bmp" })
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

      // Sem onerror o botão ficava em "Processando..." para sempre se a imagem não abrisse
      await new Promise((resolve, reject) => {
        image.onload = resolve
        image.onerror = () => reject(new Error("Não foi possível abrir a imagem"))
      })

      const canvas = canvasRef.current
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        throw new Error("Não foi possível obter o contexto do canvas")
      }

      // O cliente espera 12 peças de 256x256 (tela de 1024x768). Antes a imagem
      // era cortada no tamanho original, então qualquer imagem que não fosse
      // exatamente 1024x768 gerava peças do tamanho errado.
      const TARGET_W = 1024
      const TARGET_H = 768
      canvas.width = TARGET_W
      canvas.height = TARGET_H
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(image, 0, 0, TARGET_W, TARGET_H)

      const partWidth = TARGET_W / 4
      const partHeight = TARGET_H / 3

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
            partCtx.drawImage(canvas, x * partWidth, y * partHeight, partWidth, partHeight, 0, 0, partWidth, partHeight)

            // Nome do arquivo
            const fileName = fileNames[fileIndex] + ".bmp"

            // Converter para BMP de 24 bits usando nossa função personalizada
            const bmpBlob = canvasToBMP24(partCanvas)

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
        <Card className="theme-card">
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
          <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
            <li>Selecione uma imagem de login (qualquer formato de imagem)</li>
            <li>A imagem será recortada em 12 partes iguais</li>
            <li>Os arquivos serão salvos em formato BMP de 24 bits</li>
            <li>Os arquivos serão nomeados conforme o padrão do cliente Ragnarok</li>
            <li>Você receberá um arquivo ZIP com todas as partes</li>
            <li>Coloque os arquivos em <code>data\texture\유저인터페이스\</code> do seu cliente (ou na GRF). Se a imagem não for 1024x768, ela é redimensionada automaticamente.</li>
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
