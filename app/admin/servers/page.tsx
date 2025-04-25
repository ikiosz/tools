"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Save, Trash, Plus } from "lucide-react"

// Tipo para os clientes de servidores
type ServerClient = {
  id: string
  name: string
  region: string
  flag: string
  lastUpdate: string
  downloadUrl?: string
  officialSite?: string
  status: "online" | "maintenance" | "unknown"
}

export default function AdminServersPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [servers, setServers] = useState<ServerClient[]>([])
  const [editingServer, setEditingServer] = useState<ServerClient | null>(null)

  // Lista de bandeiras disponíveis
  const availableFlags = [
    { code: "🇧🇷", name: "Brasil" },
    { code: "🇺🇸", name: "Estados Unidos" },
    { code: "🇯🇵", name: "Japão" },
    { code: "🇰🇷", name: "Coreia" },
    { code: "🇹🇼", name: "Taiwan" },
    { code: "🇨🇳", name: "China" },
    { code: "🇵🇭", name: "Filipinas" },
    { code: "🇹🇭", name: "Tailândia" },
    { code: "🇮🇩", name: "Indonésia" },
    { code: "🇲🇾", name: "Malásia" },
    { code: "🇸🇬", name: "Singapura" },
    { code: "🇪🇺", name: "Europa" },
    { code: "🇷🇺", name: "Rússia" },
  ]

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

    // Carregar servidores (simulado)
    const savedServers = localStorage.getItem("admin_servers")
    if (savedServers) {
      setServers(JSON.parse(savedServers))
    } else {
      // Dados iniciais
      const initialServers: ServerClient[] = [
        {
          id: "bro",
          name: "bRO (Brasil)",
          region: "Brasil",
          flag: "🇧🇷",
          lastUpdate: "18/09/2024",
          downloadUrl: "https://playragnarokonlinebr.com/download",
          officialSite: "https://playragnarokonlinebr.com",
          status: "online",
        },
        {
          id: "iro",
          name: "iRO (Internacional)",
          region: "Internacional",
          flag: "🇺🇸",
          lastUpdate: "16/09/2024",
          downloadUrl: "https://www.playragnarok.com/download/",
          officialSite: "https://www.playragnarok.com",
          status: "online",
        },
      ]
      setServers(initialServers)
      localStorage.setItem("admin_servers", JSON.stringify(initialServers))
    }

    setIsLoading(false)
  }, [router, toast])

  const handleAddServer = () => {
    const newServer: ServerClient = {
      id: `server_${Date.now()}`,
      name: "Novo Servidor",
      region: "Região",
      flag: "🇧🇷",
      lastUpdate: new Date().toLocaleDateString(),
      status: "unknown",
    }

    setEditingServer(newServer)
  }

  const handleEditServer = (server: ServerClient) => {
    setEditingServer({ ...server })
  }

  const handleDeleteServer = (serverId: string) => {
    const updatedServers = servers.filter((server) => server.id !== serverId)
    setServers(updatedServers)
    localStorage.setItem("admin_servers", JSON.stringify(updatedServers))

    toast({
      title: "Servidor removido",
      description: "O servidor foi removido com sucesso.",
    })
  }

  const handleSaveServer = () => {
    if (!editingServer) return

    // Verificar se é um novo servidor ou edição
    const isNewServer = !servers.some((server) => server.id === editingServer.id)

    let updatedServers
    if (isNewServer) {
      updatedServers = [...servers, editingServer]
    } else {
      updatedServers = servers.map((server) => (server.id === editingServer.id ? editingServer : server))
    }

    setServers(updatedServers)
    localStorage.setItem("admin_servers", JSON.stringify(updatedServers))
    setEditingServer(null)

    toast({
      title: isNewServer ? "Servidor adicionado" : "Servidor atualizado",
      description: isNewServer
        ? "O novo servidor foi adicionado com sucesso."
        : "As informações do servidor foram atualizadas com sucesso.",
    })
  }

  const handleUpdateField = (field: keyof ServerClient, value: any) => {
    if (!editingServer) return
    setEditingServer({ ...editingServer, [field]: value })
  }

  if (isLoading) {
    return (
      <main className="min-h-screen theme-gradient">
        <Navbar />
        <div className="container mx-auto px-4 py-16 flex justify-center items-center">
          <div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        </div>
        <Footer />
      </main>
    )
  }

  return (
    <main className="min-h-screen theme-gradient">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Gerenciar Servidores</h1>
          <Button onClick={handleAddServer}>
            <Plus className="h-4 w-4 mr-2" /> Adicionar Servidor
          </Button>
        </div>

        {editingServer ? (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingServer.id.startsWith("server_") ? "Novo Servidor" : "Editar Servidor"}</CardTitle>
              <CardDescription>Preencha as informações do servidor</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="space-y-2">
                  <Label htmlFor="server-name">Nome do Servidor</Label>
                  <Input
                    id="server-name"
                    value={editingServer.name}
                    onChange={(e) => handleUpdateField("name", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="server-region">Região</Label>
                  <Input
                    id="server-region"
                    value={editingServer.region}
                    onChange={(e) => handleUpdateField("region", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="server-flag">Bandeira</Label>
                  <Select value={editingServer.flag} onValueChange={(value) => handleUpdateField("flag", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma bandeira" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableFlags.map((flag) => (
                        <SelectItem key={flag.code} value={flag.code}>
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{flag.code}</span>
                            <span>{flag.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="server-status">Status</Label>
                  <Select
                    value={editingServer.status}
                    onValueChange={(value: "online" | "maintenance" | "unknown") => handleUpdateField("status", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="maintenance">Manutenção</SelectItem>
                      <SelectItem value="unknown">Desconhecido</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="server-download">URL de Download</Label>
                  <Input
                    id="server-download"
                    value={editingServer.downloadUrl || ""}
                    onChange={(e) => handleUpdateField("downloadUrl", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="server-site">Site Oficial</Label>
                  <Input
                    id="server-site"
                    value={editingServer.officialSite || ""}
                    onChange={(e) => handleUpdateField("officialSite", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="server-update">Data da Última Atualização</Label>
                  <Input
                    id="server-update"
                    value={editingServer.lastUpdate}
                    onChange={(e) => handleUpdateField("lastUpdate", e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditingServer(null)}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveServer}>
                  <Save className="h-4 w-4 mr-2" /> Salvar
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bandeira</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead>Região</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Última Atualização</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {servers.map((server) => (
                      <TableRow key={server.id}>
                        <TableCell className="font-medium text-2xl">{server.flag}</TableCell>
                        <TableCell>{server.name}</TableCell>
                        <TableCell>{server.region}</TableCell>
                        <TableCell>
                          {server.status === "online"
                            ? "Online"
                            : server.status === "maintenance"
                              ? "Manutenção"
                              : "Desconhecido"}
                        </TableCell>
                        <TableCell>{server.lastUpdate}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleEditServer(server)}>
                              Editar
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => handleDeleteServer(server.id)}>
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
