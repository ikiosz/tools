"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { FileUploadForm } from "@/components/admin/file-upload-form"
import { useToast } from "@/hooks/use-toast"
import { FileText, Trash2, Download, Crown, ImageIcon } from "lucide-react"

type File = {
  id: number
  name: string
  description: string
  access: "free" | "apoiador"
  url: string
  image_url: string
  type: "file" | "image"
  created_at: string
  downloads: number
}

export default function AdminFilesPage() {
  const { toast } = useToast()
  const [files, setFiles] = useState<File[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Carregar arquivos
  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const response = await fetch("/api/files")
        if (!response.ok) {
          throw new Error("Falha ao carregar arquivos")
        }

        const data = await response.json()
        if (data.success && Array.isArray(data.files)) {
          setFiles(data.files)
        }
      } catch (error) {
        console.error("Erro ao carregar arquivos:", error)
        toast({
          title: "Erro",
          description: "Não foi possível carregar os arquivos.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchFiles()
  }, [toast])

  // Excluir arquivo
  const handleDeleteFile = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir este arquivo?")) {
      return
    }

    try {
      const response = await fetch(`/api/files/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Falha ao excluir arquivo")
      }

      const data = await response.json()

      if (data.success) {
        // Atualizar a lista de arquivos
        setFiles(files.filter((file) => file.id !== id))

        toast({
          title: "Sucesso",
          description: "Arquivo excluído com sucesso!",
        })
      } else {
        throw new Error(data.message || "Erro ao excluir arquivo")
      }
    } catch (error) {
      console.error("Erro ao excluir arquivo:", error)
      toast({
        title: "Erro",
        description: "Não foi possível excluir o arquivo.",
        variant: "destructive",
      })
    }
  }

  return (
    <main className="min-h-screen theme-gradient">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Gerenciar Arquivos</h1>

        <Tabs defaultValue="list">
          <TabsList className="mb-8">
            <TabsTrigger value="list">Lista de Arquivos</TabsTrigger>
            <TabsTrigger value="upload">Enviar Arquivo</TabsTrigger>
          </TabsList>

          <TabsContent value="list">
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {files.length > 0 ? (
                  files.map((file) => (
                    <Card key={file.id} className="overflow-hidden">
                      <div className="aspect-video relative bg-slate-800 flex items-center justify-center">
                        {file.image_url ? (
                          <img
                            src={file.image_url || "/placeholder.svg"}
                            alt={file.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = "none"
                              const parent = e.currentTarget.parentElement
                              if (parent) {
                                const iconDiv = document.createElement("div")
                                iconDiv.className = "flex items-center justify-center h-full w-full"
                                iconDiv.innerHTML =
                                  file.type === "image"
                                    ? '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="h-12 w-12 text-slate-500"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>'
                                    : '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="h-12 w-12 text-slate-500"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>'
                                parent.appendChild(iconDiv)
                              }
                            }}
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full w-full">
                            {file.type === "image" ? (
                              <ImageIcon className="h-12 w-12 text-slate-500" />
                            ) : (
                              <FileText className="h-12 w-12 text-slate-500" />
                            )}
                          </div>
                        )}
                      </div>
                      <CardHeader className="p-3">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-sm">{file.name}</CardTitle>
                          {file.access === "apoiador" ? (
                            <Badge className="bg-blue-600">
                              <Crown className="h-3 w-3 mr-1" /> Apoiador
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-green-950/20 text-green-500 border-green-800">
                              Free
                            </Badge>
                          )}
                        </div>
                        <CardDescription className="text-xs line-clamp-2">{file.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="p-3 pt-0">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Enviado em: {new Date(file.created_at).toLocaleDateString()}</span>
                          <span>{file.downloads} downloads</span>
                        </div>
                      </CardContent>
                      <CardFooter className="p-3 pt-0 flex gap-2">
                        <Button size="sm" variant="outline" className="flex-1" asChild>
                          <a href={file.url} target="_blank" rel="noopener noreferrer">
                            <Download className="h-4 w-4 mr-1" /> Download
                          </a>
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteFile(file.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </CardFooter>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center py-12">
                    <FileText className="h-16 w-16 text-slate-500 mb-4" />
                    <h3 className="text-xl font-medium mb-2">Nenhum arquivo encontrado</h3>
                    <p className="text-muted-foreground text-center">
                      Você ainda não enviou nenhum arquivo. Use a aba "Enviar Arquivo" para começar.
                    </p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="upload">
            <div className="max-w-md mx-auto">
              <FileUploadForm />
            </div>
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </main>
  )
}