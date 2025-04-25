"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"
import { Upload, ImageIcon, Loader2, LinkIcon } from "lucide-react"

export function FileUploadForm() {
  const { toast } = useToast()
  const [isUploading, setIsUploading] = useState(false)
  const [fileName, setFileName] = useState("")
  const [fileUrl, setFileUrl] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [description, setDescription] = useState("")
  const [access, setAccess] = useState("free")
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  // Função para visualizar a imagem de capa
  const handlePreviewImage = () => {
    if (imageUrl) {
      setPreviewUrl(imageUrl)
    } else {
      toast({
        title: "Erro",
        description: "Por favor, insira uma URL de imagem válida.",
        variant: "destructive",
      })
    }
  }

  // Função para enviar o arquivo
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!fileName || !fileUrl || !description) {
      toast({
        title: "Erro",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive",
      })
      return
    }

    setIsUploading(true)

    try {
      const response = await fetch("/api/files", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: fileName,
          description,
          access,
          fileUrl,
          imageUrl: imageUrl || null,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Sucesso",
          description: "Arquivo enviado com sucesso!",
        })

        // Limpar o formulário
        setFileName("")
        setFileUrl("")
        setImageUrl("")
        setDescription("")
        setAccess("free")
        setPreviewUrl(null)
      } else {
        throw new Error(data.message || "Erro ao enviar arquivo")
      }
    } catch (error) {
      console.error("Erro ao enviar arquivo:", error)
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao enviar o arquivo. Por favor, tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Enviar Novo Arquivo</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file-name">Nome do Arquivo</Label>
            <Input
              id="file-name"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="exemplo.zip"
              disabled={isUploading}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="file-url">URL do Arquivo</Label>
            <div className="flex gap-2">
              <Input
                id="file-url"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://exemplo.com/arquivo.zip"
                disabled={isUploading}
                required
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => window.open("https://www.mediafire.com/", "_blank")}
                title="Upload para MediaFire"
              >
                <LinkIcon className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Você pode fazer upload do arquivo para serviços como MediaFire, Google Drive, etc. e colar o link aqui.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image-url">URL da Imagem de Capa (opcional)</Label>
            <div className="flex gap-2">
              <Input
                id="image-url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://exemplo.com/imagem.jpg"
                disabled={isUploading}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handlePreviewImage}
                title="Visualizar imagem"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Você pode fazer upload da imagem para serviços como ImgBB, Imgur, etc. e colar o link aqui.
            </p>
          </div>

          {previewUrl && (
            <div className="mt-2 relative w-full aspect-video bg-slate-100 rounded-md overflow-hidden">
              <img
                src={previewUrl || "/placeholder.svg"}
                alt="Preview"
                className="w-full h-full object-cover"
                onError={() => {
                  toast({
                    title: "Erro",
                    description: "Não foi possível carregar a imagem. Verifique a URL.",
                    variant: "destructive",
                  })
                  setPreviewUrl(null)
                }}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isUploading}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Acesso</Label>
            <RadioGroup value={access} onValueChange={setAccess} className="flex space-x-4">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="free" id="free" disabled={isUploading} />
                <Label htmlFor="free">Free</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="apoiador" id="apoiador" disabled={isUploading} />
                <Label htmlFor="apoiador">Apoiador</Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>

        <CardFooter>
          <Button type="submit" disabled={isUploading} className="w-full">
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enviando...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" /> Enviar Arquivo
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}