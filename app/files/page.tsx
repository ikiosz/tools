"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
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
  imageUrl?: string
  type: "file" | "image"
  uploadDate: string
  downloads: number
}

export default function FilesPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [files, setFiles] = useState<UploadedFile[]>([])

  useEffect(() => {
    // Verificar se o usuário está logado
    const userJson = localStorage.getItem("user")
    const token = localStorage.getItem("token")

    if (userJson) {
      setUser(JSON.parse(userJson))
    }

    // Buscar arquivos do banco de dados
    const fetchFiles = async () => {
      try {
        let url = "/api/files"
        if (activeTab !== "all") {
          url += `?access=${activeTab}`
        }

        const response = await fetch(url, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })

        if (!response.ok) {
          throw new Error("Falha ao buscar arquivos")
        }

        const data = await response.json()
        if (data.success) {
          setFiles(data.files)
        } else {
          toast({
            title: "Erro",
            description: data.message || "Erro ao carregar arquivos",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Erro ao buscar arquivos:", error)
        toast({
          title: "Erro",
          description: "Não foi possível carregar os arquivos",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchFiles()
  }, [activeTab, toast])

  // Filtrar arquivos com base na pesquisa
  const filteredFiles = files.filter((file) => {
    return (
      file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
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

    try {
      // Registrar o download na API
      const token = localStorage.getItem("token")
      if (token) {
        await fetch("/api/files/download", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ fileId: file.id }),
        })
      }

      // Iniciar download
      window.open(file.url, "_blank")

      toast({
        title: "Download iniciado",
        description: `O arquivo "${file.name}" está sendo baixado.`,
      })
    } catch (error) {
      console.error("Erro ao registrar download:", error)
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen theme-gradient">
        <Navbar />
        <div className="container mx-auto px-4 py-16 flex justify-center items-center">
          <div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen theme-gradient">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold">Arquivos</h1>
            <p className="text-muted-foreground">Baixe arquivos e recursos para seu servidor rAthena</p>
          </div>
          {user?.isPremium && (
            <Badge className="bg-blue-600">
              <Crown className="h-4 w-4 mr-1" /> Apoiador
            </Badge>
          )}
        </div>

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
                      {file.imageUrl ? (
                        <img
                          src={file.imageUrl || "/placeholder.svg"}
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
                        <span>Enviado em: {file.uploadDate}</span>
                        <span>{file.downloads} downloads</span>
                      </div>
                    </CardContent>
                    <CardFooter className="p-2 pt-0">
                      <Button
                        onClick={() => handleDownload(file)}
                        className="w-full"
                        size="sm"
                        variant={file.access === "apoiador" && (!user || !user.isPremium) ? "outline" : "default"}
                        disabled={file.access === "apoiador" && (!user || !user.isPremium)}
                      >
                        {file.access === "apoiador" && (!user || !user.isPremium) ? (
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
    </main>
  )
}
