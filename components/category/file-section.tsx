"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Crown, Search, Download, Lock, FileText, ImageIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Tipo para os arquivos
type UploadedFile = {
  id: string | number
  name: string
  description: string
  access: "free" | "apoiador"
  url: string
  image_url?: string
  type: "file" | "image"
  created_at?: string
  upload_date?: string
  downloads: number
}

export function FileSection() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [downloadingFiles, setDownloadingFiles] = useState<string[]>([])

  useEffect(() => {
    // Verificar se o usuário está logado
    const userJson = localStorage.getItem("user")
    if (userJson) {
      setUser(JSON.parse(userJson))
    }

    // Carregar arquivos
    fetchFiles()
  }, [activeTab])

  const fetchFiles = async () => {
    setIsLoading(true)
    try {
      // Construir parâmetros de consulta com base na aba ativa
      const queryParams = new URLSearchParams()

      if (activeTab === "free") {
        queryParams.append("access", "free")
      } else if (activeTab === "apoiador") {
        queryParams.append("access", "apoiador")
      }

      const response = await fetch(`/api/files?${queryParams.toString()}`)
      const data = await response.json()

      if (data.success) {
        setFiles(data.files)
      } else {
        toast({
          title: "Erro ao carregar arquivos",
          description: data.message || "Não foi possível carregar os arquivos.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao buscar arquivos:", error)
      toast({
        title: "Erro ao carregar arquivos",
        description: "Ocorreu um erro ao tentar carregar os arquivos.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Filtrar arquivos com base na pesquisa
  const filteredFiles = files.filter((file) => {
    // Filtrar por termo de pesquisa
    const matchesSearch =
      file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.description.toLowerCase().includes(searchTerm.toLowerCase())

    // Filtrar por tipo de arquivo (aba)
    if (activeTab === "all") return matchesSearch
    if (activeTab === "free") return matchesSearch && file.access === "free"
    if (activeTab === "apoiador") return matchesSearch && file.access === "apoiador"

    return matchesSearch
  })

  const handleDownload = async (file: UploadedFile) => {
    // Verificar se o usuário pode baixar o arquivo
    if (file.access === "apoiador" && (!user || !user.isPremium)) {
      toast({
        title: "Acesso restrito",
        description: "Este arquivo está disponível apenas para apoiadores.",
        variant: "destructive",
      })
      return
    }

    // Marcar arquivo como sendo baixado (para mostrar estado de carregamento)
    setDownloadingFiles((prev) => [...prev, file.id.toString()])

    try {
      // Registrar o download na API
      await fetch("/api/files/download", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fileId: file.id }),
      })

      // Atualizar o contador de downloads na interface
      setFiles((prevFiles) => prevFiles.map((f) => (f.id === file.id ? { ...f, downloads: f.downloads + 1 } : f)))

      // Iniciar o download
      window.open(file.url, "_blank")

      toast({
        title: "Download iniciado",
        description: `O arquivo "${file.name}" está sendo baixado.`,
      })
    } catch (error) {
      console.error("Erro ao registrar download:", error)
      toast({
        title: "Erro ao iniciar download",
        description: "Ocorreu um erro ao tentar iniciar o download.",
        variant: "destructive",
      })
    } finally {
      // Remover arquivo da lista de downloads em andamento
      setDownloadingFiles((prev) => prev.filter((id) => id !== file.id.toString()))
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="mt-6">
      <div className="mb-6 relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
        <Input
          type="search"
          placeholder="Buscar arquivos..."
          className="pl-8"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="free">Free</TabsTrigger>
          <TabsTrigger value="apoiador">Apoiadores</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredFiles.length > 0 ? (
              filteredFiles.map((file) => (
                <Card key={file.id} className="overflow-hidden">
                  <div className="aspect-video relative bg-slate-800 flex items-center justify-center">
                    {file.image_url ? (
                      <img
                        src={file.image_url || "/placeholder.svg"}
                        alt={file.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        {file.type === "image" ? (
                          <ImageIcon className="h-12 w-12 text-slate-500" />
                        ) : (
                          <FileText className="h-12 w-12 text-slate-500" />
                        )}
                      </div>
                    )}
                    {file.access === "apoiador" && (!user || !user.isPremium) && (
                      <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                        <Lock className="h-12 w-12 text-amber-500" />
                        <span className="absolute bottom-4 text-amber-500 font-medium">Conteúdo para Apoiadores</span>
                      </div>
                    )}
                  </div>
                  <CardHeader className="p-2">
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
                    <CardDescription className="text-xs line-clamp-1">{file.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="p-2 pt-0">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Enviado em: {file.created_at || file.upload_date}</span>
                      <span
                        className={downloadingFiles.includes(file.id.toString()) ? "text-blue-500 font-medium" : ""}
                      >
                        {file.downloads} downloads
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter className="p-2 pt-0">
                    <Button
                      onClick={() => handleDownload(file)}
                      className="w-full"
                      size="sm"
                      variant={file.access === "apoiador" && (!user || !user.isPremium) ? "outline" : "default"}
                      disabled={
                        (file.access === "apoiador" && (!user || !user.isPremium)) ||
                        downloadingFiles.includes(file.id.toString())
                      }
                    >
                      {downloadingFiles.includes(file.id.toString()) ? (
                        <>
                          <div className="w-4 h-4 border-2 border-t-white border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin mr-2"></div>
                          Baixando...
                        </>
                      ) : file.access === "apoiador" && (!user || !user.isPremium) ? (
                        <>
                          <Lock className="h-4 w-4 mr-2" /> Conteúdo para Apoiadores
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 mr-2" /> Download
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              ))
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center py-12">
                <FileText className="h-16 w-16 text-slate-500 mb-4" />
                <h3 className="text-xl font-medium mb-2">Nenhum arquivo encontrado</h3>
                <p className="text-muted-foreground text-center">
                  Não encontramos arquivos correspondentes à sua pesquisa.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {!user?.isPremium && (
        <Card className="mt-8 border-amber-800 bg-amber-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" /> Torne-se um Apoiador
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              Torne-se um apoiador para ter acesso a todos os arquivos exclusivos, incluindo scripts, mapas
              personalizados e muito mais!
            </p>
          </CardContent>
          <CardFooter>
            <a href="https://discord.gg/UNKKhdqyHx" target="_blank" rel="noopener noreferrer">
              <Button>Seja um Apoiador</Button>
            </a>
          </CardFooter>
        </Card>
      )}
    </div>
  )
}
