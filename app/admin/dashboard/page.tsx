"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Crown, Search, Shield, Users, File, Upload, Trash, Download, ImageIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Tipo para os arquivos
type UploadedFile = {
  id: string
  name: string
  description: string
  access: "free" | "apoiador"
  url: string
  imageUrl?: string
  type: "file" | "image"
  uploadDate: string
  downloads: number
}

// Tipo para usuários
type User = {
  id: number
  name: string
  email: string
  role: string
  isPremium: boolean
  registeredAt: string
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [users, setUsers] = useState<User[]>([])
  const [isLoadingUsers, setIsLoadingUsers] = useState(true)

  // Estado para arquivos
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [fileAccess, setFileAccess] = useState<"free" | "apoiador">("free")
  const [fileDescription, setFileDescription] = useState("")
  const [fileSearchTerm, setFileSearchTerm] = useState("")

  // Adicionar estado para estatísticas
  const [statistics, setStatistics] = useState({
    totalUsers: 0,
    totalSupporters: 0,
    totalFiles: 0,
    totalDownloads: 0,
    dailyVisits: 0,
    totalVisits: 0,
  })

  useEffect(() => {
    // Verificar se o usuário está logado e é admin
    const userJson = localStorage.getItem("user")

    if (!userJson) {
      router.push("/auth/login")
      return
    }

    const userData = JSON.parse(userJson)

    if (userData.role !== "admin") {
      toast({
        title: "Acesso negado",
        description: "Você não tem permissão para acessar esta página.",
        variant: "destructive",
      })
      router.push("/dashboard")
      return
    }

    setUser(userData)
    setIsLoading(false)

    // Carregar usuários do banco de dados
    fetchUsers()

    // Carregar arquivos do banco de dados
    fetchFiles()

    // Carregar estatísticas
    fetchStatistics()
  }, [router, toast])

  // Atualizar a função fetchStatistics para armazenar os dados no estado
  const fetchStatistics = async () => {
    try {
      const response = await fetch("/api/statistics")
      if (!response.ok) {
        throw new Error(`Erro ao buscar estatísticas: ${response.status}`)
      }
      const data = await response.json()
      setStatistics(data)
    } catch (error) {
      console.error("Erro ao buscar estatísticas:", error)
      toast({
        title: "Erro",
        description: "Não foi possível carregar as estatísticas.",
        variant: "destructive",
      })
    }
  }

  // Adicionar função para buscar arquivos
  const fetchFiles = async () => {
    try {
      const response = await fetch("/api/files")
      if (!response.ok) {
        throw new Error(`Erro ao buscar arquivos: ${response.status}`)
      }
      const data = await response.json()
      if (data.success && Array.isArray(data.files)) {
        setUploadedFiles(
          data.files.map((file: any) => ({
            id: file.id,
            name: file.name,
            description: file.description,
            access: file.access,
            url: file.url,
            imageUrl: file.image_url,
            type: file.type,
            uploadDate: new Date(file.upload_date).toLocaleDateString(),
            downloads: file.downloads,
          })),
        )
      }
    } catch (error) {
      console.error("Erro ao buscar arquivos:", error)
      toast({
        title: "Erro",
        description: "Não foi possível carregar a lista de arquivos.",
        variant: "destructive",
      })
    }
  }

  const fetchUsers = async () => {
    setIsLoadingUsers(true)
    try {
      const response = await fetch("/api/users")
      if (!response.ok) {
        throw new Error(`Erro ao buscar usuários: ${response.status}`)
      }
      const data = await response.json()
      setUsers(
        data.users.map((user: any) => ({
          ...user,
          registeredAt: new Date(user.created_at).toLocaleDateString(),
        })),
      )
    } catch (error) {
      console.error("Erro ao buscar usuários:", error)
      toast({
        title: "Erro",
        description: "Não foi possível carregar a lista de usuários.",
        variant: "destructive",
      })
    } finally {
      setIsLoadingUsers(false)
    }
  }

  const togglePremium = async (userId: number) => {
    try {
      // Usar o método PUT corretamente
      const response = await fetch(`/api/users/${userId}/toggle-premium`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
      })

      // Verificar se a resposta é JSON válido antes de tentar fazer o parse
      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error(`Resposta inválida do servidor: ${await response.text()}`)
      }

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `Erro ao atualizar usuário: ${response.status}`)
      }

      const data = await response.json()

      // Atualizar a lista de usuários
      setUsers(
        users.map((user) => {
          if (user.id === userId) {
            return { ...user, isPremium: data.isPremium }
          }
          return user
        }),
      )

      toast({
        title: "Status atualizado",
        description: `Status de apoiador do usuário atualizado com sucesso.`,
      })
    } catch (error) {
      console.error("Erro ao atualizar status de apoiador:", error)
      toast({
        title: "Erro",
        description: `Não foi possível atualizar o status de apoiador: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        variant: "destructive",
      })
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const filteredFiles = uploadedFiles.filter(
    (file) =>
      file.name.toLowerCase().includes(fileSearchTerm.toLowerCase()) ||
      file.description.toLowerCase().includes(fileSearchTerm.toLowerCase()),
  )

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedImage(file)
    }
  }

  const handleFileUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "Erro",
        description: "Por favor, selecione um arquivo para enviar.",
        variant: "destructive",
      })
      return
    }

    if (!fileDescription) {
      toast({
        title: "Erro",
        description: "Por favor, adicione uma descrição para o arquivo.",
        variant: "destructive",
      })
      return
    }

    // Criar FormData para enviar o arquivo
    const formData = new FormData()
    formData.append("file", selectedFile)
    formData.append("description", fileDescription)
    formData.append("access", fileAccess)

    if (selectedImage) {
      formData.append("image", selectedImage)
    }

    try {
      // Enviar o arquivo para a API
      const response = await fetch("/api/files", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || `Erro ao enviar arquivo: ${response.status}`)
      }

      const data = await response.json()

      // Atualizar a lista de arquivos
      fetchFiles()

      setSelectedFile(null)
      setSelectedImage(null)
      setFileDescription("")

      toast({
        title: "Arquivo enviado",
        description: `O arquivo "${selectedFile.name}" foi enviado com sucesso.`,
      })
    } catch (error) {
      console.error("Erro ao enviar arquivo:", error)
      toast({
        title: "Erro",
        description: `Não foi possível enviar o arquivo: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        variant: "destructive",
      })
    }
  }

  const handleDeleteFile = async (fileId: string) => {
    try {
      const response = await fetch(`/api/files/${fileId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || `Erro ao excluir arquivo: ${response.status}`)
      }

      // Atualizar a lista de arquivos
      fetchFiles()

      toast({
        title: "Arquivo removido",
        description: "O arquivo foi removido com sucesso.",
      })
    } catch (error) {
      console.error("Erro ao excluir arquivo:", error)
      toast({
        title: "Erro",
        description: `Não foi possível excluir o arquivo: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        variant: "destructive",
      })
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
            <h1 className="text-3xl font-bold">Painel de Administração</h1>
            <p className="text-muted-foreground">Gerencie usuários e configurações do sistema</p>
          </div>
          <Badge className="bg-red-600">
            <Shield className="h-4 w-4 mr-1" /> Administrador
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href="/admin/servers">
            <Card className="bg-slate-900/60 border-slate-800 hover:border-slate-700 transition-colors cursor-pointer h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-500" /> Gerenciar Usuários
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Gerencie os usuários do sistema.</CardDescription>
                <div className="text-2xl font-bold">{statistics.totalUsers}</div>
                <p className="text-xs text-muted-foreground">Total de usuários</p>
              </CardContent>
            </Card>
          </Link>

          <Card className="bg-slate-900/60 border-slate-800 hover:border-slate-700 transition-colors cursor-pointer h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-green-500" /> Apoiadores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Gerencie os usuários com status de apoiador.</CardDescription>
              <div className="text-2xl font-bold">{statistics.totalSupporters}</div>
              <p className="text-xs text-muted-foreground">Total de apoiadores</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/60 border-slate-800 hover:border-slate-700 transition-colors cursor-pointer h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-amber-500" /> Visitantes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Número de visitantes diários.</CardDescription>
              <div className="text-2xl font-bold">{statistics.dailyVisits}</div>
              <p className="text-xs text-muted-foreground">Visitantes diários</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/60 border-slate-800 hover:border-slate-700 transition-colors cursor-pointer h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5 text-red-500" /> Downloads
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Total de downloads de arquivos.</CardDescription>
              <div className="text-2xl font-bold">{statistics.totalDownloads}</div>
              <p className="text-xs text-muted-foreground">Downloads totais</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="files">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="files">
              <File className="h-4 w-4 mr-2" /> Arquivos
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-2" /> Usuários
            </TabsTrigger>
            <TabsTrigger value="premium">
              <Crown className="h-4 w-4 mr-2" /> Gerenciar Apoiadores
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Shield className="h-4 w-4 mr-2" /> Configurações
            </TabsTrigger>
          </TabsList>

          <TabsContent value="files">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciamento de Arquivos</CardTitle>
                <CardDescription>Compartilhe arquivos com seus usuários</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="file-upload">Arquivo</Label>
                      <Input type="file" id="file-upload" onChange={handleFileSelect} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="file-image">Imagem de Capa (opcional)</Label>
                      <Input type="file" id="file-image" accept="image/*" onChange={handleImageSelect} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="file-description">Descrição</Label>
                      <Textarea
                        id="file-description"
                        placeholder="Descreva o conteúdo do arquivo..."
                        value={fileDescription}
                        onChange={(e) => setFileDescription(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="file-access">Tipo de Acesso</Label>
                      <Select value={fileAccess} onValueChange={(value: "free" | "apoiador") => setFileAccess(value)}>
                        <SelectTrigger id="file-access">
                          <SelectValue placeholder="Selecione o tipo de acesso" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="free">Free (Todos os usuários)</SelectItem>
                          <SelectItem value="apoiador">Apoiadores (Acesso exclusivo)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-2 mt-8">
                      <Button
                        onClick={handleFileUpload}
                        disabled={!selectedFile || !fileDescription}
                        className="w-full"
                      >
                        <Upload className="h-4 w-4 mr-2" /> Enviar Arquivo
                      </Button>
                    </div>

                    {selectedFile && (
                      <div className="p-4 border rounded-md mt-4">
                        <p className="text-sm font-medium">Arquivo selecionado:</p>
                        <p className="text-sm">{selectedFile.name}</p>
                        <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024).toFixed(2)} KB</p>
                      </div>
                    )}

                    {selectedImage && (
                      <div className="p-4 border rounded-md mt-4">
                        <p className="text-sm font-medium">Imagem de capa selecionada:</p>
                        <p className="text-sm">{selectedImage.name}</p>
                        <p className="text-xs text-muted-foreground">{(selectedImage.size / 1024).toFixed(2)} KB</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8">
                  <div className="mb-4 relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      type="search"
                      placeholder="Buscar arquivos..."
                      className="pl-8"
                      value={fileSearchTerm}
                      onChange={(e) => setFileSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Imagem</TableHead>
                          <TableHead>Nome</TableHead>
                          <TableHead>Descrição</TableHead>
                          <TableHead>Acesso</TableHead>
                          <TableHead>Data</TableHead>
                          <TableHead>Downloads</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredFiles.map((file) => (
                          <TableRow key={file.id}>
                            <TableCell>
                              <div className="w-12 h-12 rounded-md overflow-hidden bg-slate-800 flex items-center justify-center">
                                {file.imageUrl ? (
                                  <img
                                    src={file.imageUrl || "/placeholder.svg"}
                                    alt={file.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <ImageIcon className="h-6 w-6 text-slate-400" />
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{file.name}</TableCell>
                            <TableCell className="max-w-[200px] truncate">{file.description}</TableCell>
                            <TableCell>
                              {file.access === "free" ? (
                                <Badge variant="outline" className="bg-green-950/20 text-green-500 border-green-800">
                                  Free
                                </Badge>
                              ) : (
                                <Badge className="bg-blue-600">
                                  <Crown className="h-3 w-3 mr-1" /> Apoiador
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>{file.uploadDate}</TableCell>
                            <TableCell>{file.downloads}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <a href={file.url} download={file.name} target="_blank" rel="noopener noreferrer">
                                  <Button variant="ghost" size="sm">
                                    <Download className="h-4 w-4 mr-2" /> Download
                                  </Button>
                                </a>
                                <Button variant="destructive" size="sm" onClick={() => handleDeleteFile(file.id)}>
                                  <Trash className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciamento de Usuários</CardTitle>
                <CardDescription>Visualize e gerencie todos os usuários do sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    type="search"
                    placeholder="Buscar por nome ou email..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {isLoadingUsers ? (
                  <div className="flex justify-center py-8">
                    <div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Data de Registro</TableHead>
                          <TableHead>Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers.length > 0 ? (
                          filteredUsers.map((user) => (
                            <TableRow key={user.id}>
                              <TableCell>{user.name}</TableCell>
                              <TableCell>{user.email}</TableCell>
                              <TableCell>
                                {user.role === "admin" ? (
                                  <Badge className="bg-red-600">Admin</Badge>
                                ) : user.isPremium ? (
                                  <Badge className="bg-blue-600">Apoiador</Badge>
                                ) : (
                                  <Badge variant="outline">Free</Badge>
                                )}
                              </TableCell>
                              <TableCell>{user.registeredAt}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button variant="outline" size="sm">
                                    Editar
                                  </Button>
                                  <Button
                                    variant={user.isPremium ? "destructive" : "default"}
                                    size="sm"
                                    onClick={() => togglePremium(user.id)}
                                  >
                                    {user.isPremium ? "Remover Apoiador" : "Adicionar Apoiador"}
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-4">
                              Nenhum usuário encontrado
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="premium">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Usuários Apoiadores</CardTitle>
                  <CardDescription>Gerencie os usuários com status de apoiador</CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingUsers ? (
                    <div className="flex justify-center py-8">
                      <div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Nome</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead>Data de Registro</TableHead>
                              <TableHead>Ações</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {users
                              .filter((user) => user.isPremium)
                              .map((user) => (
                                <TableRow key={user.id}>
                                  <TableCell>{user.name}</TableCell>
                                  <TableCell>{user.email}</TableCell>
                                  <TableCell>{user.registeredAt}</TableCell>
                                  <TableCell>
                                    <Button variant="destructive" size="sm" onClick={() => togglePremium(user.id)}>
                                      Remover Apoiador
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            {users.filter((user) => user.isPremium).length === 0 && (
                              <TableRow>
                                <TableCell colSpan={4} className="text-center py-4">
                                  Nenhum usuário apoiador encontrado
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Estatísticas de Apoiadores</CardTitle>
                  <CardDescription>Visão geral dos usuários apoiadores</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Card>
                        <CardContent className="pt-6">
                          <div className="text-2xl font-bold">{users.filter((user) => user.isPremium).length}</div>
                          <p className="text-xs text-muted-foreground">Total de apoiadores</p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="pt-6">
                          <div className="text-2xl font-bold">
                            {users.length > 0
                              ? ((users.filter((user) => user.isPremium).length / users.length) * 100).toFixed(1)
                              : "0"}
                            %
                          </div>
                          <p className="text-xs text-muted-foreground">Porcentagem de apoiadores</p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Configurações do Sistema</CardTitle>
                <CardDescription>Gerencie as configurações globais do sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="site-name">Nome do Site</Label>
                      <Input id="site-name" defaultValue="Tools Help rAthena" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="admin-email">Email do Administrador</Label>
                      <Input id="admin-email" defaultValue="" placeholder="admin@seudominio.com" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maintenance-mode">Modo de Manutenção</Label>
                      <Select defaultValue="off">
                        <SelectTrigger id="maintenance-mode">
                          <SelectValue placeholder="Selecione uma opção" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="off">Desativado</SelectItem>
                          <SelectItem value="on">Ativado</SelectItem>
                          <SelectItem value="scheduled">Agendado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="registration">Registro de Novos Usuários</Label>
                      <Select defaultValue="enabled">
                        <SelectTrigger id="registration">
                          <SelectValue placeholder="Selecione uma opção" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="enabled">Habilitado</SelectItem>
                          <SelectItem value="disabled">Desabilitado</SelectItem>
                          <SelectItem value="approval">Requer Aprovação</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button className="mt-4">Salvar Configurações</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
