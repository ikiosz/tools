"use client"

import { Textarea } from "@/components/ui/textarea"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Save, Trash, Plus } from "lucide-react"

// Tipo para os emuladores
type Emulator = {
  id: string
  name: string
  description: string
  githubUrl: string
  websiteUrl?: string
  forumUrl?: string
  docsUrl?: string
  stars: number
  forks: number
  language: string
  lastUpdate: string
  status: "active" | "maintenance" | "deprecated"
}

export default function AdminEmulatorsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [emulators, setEmulators] = useState<Emulator[]>([
    {
      id: "rathena",
      name: "rAthena",
      description:
        "Um emulador de servidor Ragnarok Online de código aberto, escrito em C++. Suporta as versões mais recentes do jogo e possui uma comunidade ativa de desenvolvedores.",
      githubUrl: "https://github.com/rathena/rathena",
      websiteUrl: "https://rathena.org",
      forumUrl: "https://rathena.org/board",
      docsUrl: "https://github.com/rathena/rathena/wiki",
      stars: 1800,
      forks: 1200,
      language: "C++",
      lastUpdate: "20/09/2024",
      status: "active",
    },
    {
      id: "hercules",
      name: "Hercules",
      description:
        "Um emulador de servidor Ragnarok Online derivado do Athena, com foco em desempenho e estabilidade. Mantém compatibilidade com scripts e plugins do rAthena.",
      githubUrl: "https://github.com/HerculesWS/Hercules",
      websiteUrl: "https://herc.ws",
      forumUrl: "https://herc.ws/board",
      docsUrl: "https://github.com/HerculesWS/Hercules/wiki",
      stars: 1200,
      forks: 800,
      language: "C",
      lastUpdate: "15/09/2024",
      status: "active",
    },
  ])
  const [newEmulator, setNewEmulator] = useState<Partial<Emulator>>({
    id: "",
    name: "",
    description: "",
    githubUrl: "",
    websiteUrl: "",
    forumUrl: "",
    docsUrl: "",
    stars: 0,
    forks: 0,
    language: "",
    lastUpdate: new Date().toLocaleDateString("pt-BR"),
    status: "active",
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

    // Carregar emuladores do localStorage se existirem
    const savedEmulators = localStorage.getItem("adminEmulators")
    if (savedEmulators) {
      try {
        setEmulators(JSON.parse(savedEmulators))
      } catch (e) {
        console.error("Erro ao carregar emuladores:", e)
      }
    }

    setIsLoading(false)
  }, [router, toast])

  const handleSaveEmulators = async () => {
    setIsSaving(true)
    try {
      // Simular um pequeno atraso para mostrar o estado de salvamento
      await new Promise((resolve) => setTimeout(resolve, 800))
      localStorage.setItem("adminEmulators", JSON.stringify(emulators))
      toast({
        title: "Emuladores salvos",
        description: "As informações dos emuladores foram salvas com sucesso.",
      })
    } catch (e) {
      console.error("Erro ao salvar emuladores:", e)
      toast({
        title: "Erro ao salvar",
        description: "Ocorreu um erro ao salvar as informações dos emuladores.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdateEmulator = (id: string, field: keyof Emulator, value: any) => {
    setEmulators(emulators.map((emulator) => (emulator.id === id ? { ...emulator, [field]: value } : emulator)))
  }

  const handleDeleteEmulator = (id: string) => {
    setEmulators(emulators.filter((emulator) => emulator.id !== id))
    toast({
      title: "Emulador removido",
      description: "O emulador foi removido com sucesso.",
    })
  }

  const handleAddEmulator = () => {
    if (!newEmulator.id || !newEmulator.name || !newEmulator.githubUrl) {
      toast({
        title: "Campos obrigatórios",
        description: "ID, Nome e URL do GitHub são campos obrigatórios.",
        variant: "destructive",
      })
      return
    }

    if (emulators.some((emulator) => emulator.id === newEmulator.id)) {
      toast({
        title: "ID duplicado",
        description: "Já existe um emulador com este ID.",
        variant: "destructive",
      })
      return
    }

    setEmulators([...emulators, newEmulator as Emulator])
    setNewEmulator({
      id: "",
      name: "",
      description: "",
      githubUrl: "",
      websiteUrl: "",
      forumUrl: "",
      docsUrl: "",
      stars: 0,
      forks: 0,
      language: "",
      lastUpdate: new Date().toLocaleDateString("pt-BR"),
      status: "active",
    })

    toast({
      title: "Emulador adicionado",
      description: "O novo emulador foi adicionado com sucesso.",
    })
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
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold">Gerenciamento de Emuladores</h1>
            <p className="text-muted-foreground">Gerencie os emuladores de servidor Ragnarok Online</p>
          </div>
          <Button onClick={handleSaveEmulators} disabled={isSaving}>
            {isSaving ? (
              <>
                <div className="h-4 w-4 mr-2 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                Salvando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" /> Salvar Alterações
              </>
            )}
          </Button>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Emuladores Existentes</CardTitle>
            <CardDescription>Edite as informações dos emuladores existentes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {emulators.map((emulator) => (
                <Card key={emulator.id} className="bg-slate-800 border-slate-700 overflow-hidden">
                  <div
                    className={`h-2 ${emulator.status === "active" ? "bg-green-500" : emulator.status === "maintenance" ? "bg-amber-500" : "bg-red-500"}`}
                  ></div>
                  <CardHeader>
                    <div className="flex justify-between">
                      <div>
                        <CardTitle>
                          <Input
                            value={emulator.name}
                            onChange={(e) => handleUpdateEmulator(emulator.id, "name", e.target.value)}
                            className="text-xl font-bold"
                          />
                        </CardTitle>
                        <CardDescription className="mt-2">ID: {emulator.id}</CardDescription>
                      </div>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteEmulator(emulator.id)}>
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label>Descrição</Label>
                        <Textarea
                          value={emulator.description}
                          onChange={(e) => handleUpdateEmulator(emulator.id, "description", e.target.value)}
                          rows={3}
                        />
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>URL do GitHub</Label>
                          <Input
                            value={emulator.githubUrl}
                            onChange={(e) => handleUpdateEmulator(emulator.id, "githubUrl", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Site Oficial</Label>
                          <Input
                            value={emulator.websiteUrl || ""}
                            onChange={(e) => handleUpdateEmulator(emulator.id, "websiteUrl", e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>URL do Fórum</Label>
                        <Input
                          value={emulator.forumUrl || ""}
                          onChange={(e) => handleUpdateEmulator(emulator.id, "forumUrl", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>URL da Documentação</Label>
                        <Input
                          value={emulator.docsUrl || ""}
                          onChange={(e) => handleUpdateEmulator(emulator.id, "docsUrl", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Linguagem</Label>
                        <Input
                          value={emulator.language}
                          onChange={(e) => handleUpdateEmulator(emulator.id, "language", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Status</Label>
                        <Select
                          value={emulator.status}
                          onValueChange={(value) => handleUpdateEmulator(emulator.id, "status", value)}
                        >
                          <SelectTrigger
                            className={
                              emulator.status === "active"
                                ? "border-green-500 bg-green-950/20"
                                : emulator.status === "maintenance"
                                  ? "border-amber-500 bg-amber-950/20"
                                  : "border-red-500 bg-red-950/20"
                            }
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">
                              <div className="flex items-center">
                                <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                                Ativo
                              </div>
                            </SelectItem>
                            <SelectItem value="maintenance">
                              <div className="flex items-center">
                                <div className="w-2 h-2 rounded-full bg-amber-500 mr-2"></div>
                                Manutenção
                              </div>
                            </SelectItem>
                            <SelectItem value="deprecated">
                              <div className="flex items-center">
                                <div className="w-2 h-2 rounded-full bg-red-500 mr-2"></div>
                                Descontinuado
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Última Atualização</Label>
                        <Input
                          value={emulator.lastUpdate}
                          onChange={(e) => handleUpdateEmulator(emulator.id, "lastUpdate", e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Estrelas</Label>
                          <Input
                            type="number"
                            value={emulator.stars}
                            onChange={(e) => handleUpdateEmulator(emulator.id, "stars", Number(e.target.value))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Forks</Label>
                          <Input
                            type="number"
                            value={emulator.forks}
                            onChange={(e) => handleUpdateEmulator(emulator.id, "forks", Number(e.target.value))}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Adicionar Novo Emulador</CardTitle>
            <CardDescription>Preencha os campos para adicionar um novo emulador</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <Label htmlFor="new-id">ID (único)</Label>
                <Input
                  id="new-id"
                  value={newEmulator.id}
                  onChange={(e) => setNewEmulator({ ...newEmulator, id: e.target.value })}
                  placeholder="Ex: rathena"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-name">Nome</Label>
                <Input
                  id="new-name"
                  value={newEmulator.name}
                  onChange={(e) => setNewEmulator({ ...newEmulator, name: e.target.value })}
                  placeholder="Ex: rAthena"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="new-description">Descrição</Label>
                <Textarea
                  id="new-description"
                  value={newEmulator.description}
                  onChange={(e) => setNewEmulator({ ...newEmulator, description: e.target.value })}
                  placeholder="Descrição do emulador"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-githubUrl">URL do GitHub</Label>
                <Input
                  id="new-githubUrl"
                  value={newEmulator.githubUrl}
                  onChange={(e) => setNewEmulator({ ...newEmulator, githubUrl: e.target.value })}
                  placeholder="Ex: https://github.com/org/repo"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-websiteUrl">Site Oficial</Label>
                <Input
                  id="new-websiteUrl"
                  value={newEmulator.websiteUrl}
                  onChange={(e) => setNewEmulator({ ...newEmulator, websiteUrl: e.target.value })}
                  placeholder="Ex: https://example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-forumUrl">URL do Fórum</Label>
                <Input
                  id="new-forumUrl"
                  value={newEmulator.forumUrl}
                  onChange={(e) => setNewEmulator({ ...newEmulator, forumUrl: e.target.value })}
                  placeholder="Ex: https://example.com/forum"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-docsUrl">URL da Documentação</Label>
                <Input
                  id="new-docsUrl"
                  value={newEmulator.docsUrl}
                  onChange={(e) => setNewEmulator({ ...newEmulator, docsUrl: e.target.value })}
                  placeholder="Ex: https://example.com/docs"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-language">Linguagem</Label>
                <Input
                  id="new-language"
                  value={newEmulator.language}
                  onChange={(e) => setNewEmulator({ ...newEmulator, language: e.target.value })}
                  placeholder="Ex: C++"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-status">Status</Label>
                <Select
                  value={newEmulator.status as string}
                  onValueChange={(value) =>
                    setNewEmulator({ ...newEmulator, status: value as "active" | "maintenance" | "deprecated" })
                  }
                >
                  <SelectTrigger id="new-status">
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                        Ativo
                      </div>
                    </SelectItem>
                    <SelectItem value="maintenance">
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-amber-500 mr-2"></div>
                        Manutenção
                      </div>
                    </SelectItem>
                    <SelectItem value="deprecated">
                      <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-red-500 mr-2"></div>
                        Descontinuado
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-stars">Estrelas</Label>
                <Input
                  id="new-stars"
                  type="number"
                  value={newEmulator.stars}
                  onChange={(e) => setNewEmulator({ ...newEmulator, stars: Number(e.target.value) })}
                  placeholder="Ex: 1000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-forks">Forks</Label>
                <Input
                  id="new-forks"
                  type="number"
                  value={newEmulator.forks}
                  onChange={(e) => setNewEmulator({ ...newEmulator, forks: Number(e.target.value) })}
                  placeholder="Ex: 500"
                />
              </div>
            </div>
            <Button onClick={handleAddEmulator}>
              <Plus className="h-4 w-4 mr-2" /> Adicionar Emulador
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
