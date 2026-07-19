"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  Map,
  Database,
  Calendar,
  Github,
  ImportIcon as FileImport,
  BarChart2,
  Activity,
  Zap,
  Gift,
  Bot,
  Layers,
  Code,
  Settings,
  Cpu,
  Server,
} from "lucide-react"
import { Button } from "@/components/ui/button"

type SuggestionTool = {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  category: "database" | "client" | "scripts" | "admin" | "integration"
  complexity: "low" | "medium" | "high"
}

export function SuggestionsGrid() {
  const [selectedTool, setSelectedTool] = useState<SuggestionTool | null>(null)
  const [filter, setFilter] = useState<string | null>(null)

  const tools: SuggestionTool[] = [
    {
      id: "map-viewer",
      title: "Visualizador de Mapas",
      description: "Visualize e edite mapas do jogo com uma interface gráfica intuitiva",
      icon: <Map className="h-8 w-8 text-emerald-500" />,
      category: "client",
      complexity: "high",
    },
    {
      id: "db-integration",
      title: "Integração com Banco de Dados",
      description: "Conecte-se diretamente ao banco de dados do seu servidor para editar informações",
      icon: <Database className="h-8 w-8 text-blue-500" />,
      category: "database",
      complexity: "medium",
    },
    {
      id: "event-generator",
      title: "Gerador de Eventos",
      description: "Crie scripts para eventos sazonais como Natal, Halloween, etc.",
      icon: <Calendar className="h-8 w-8 text-red-500" />,
      category: "scripts",
      complexity: "medium",
    },
    {
      id: "github-integration",
      title: "Integração com GitHub/GitLab",
      description: "Salve e versione seus scripts diretamente em repositórios Git",
      icon: <Github className="h-8 w-8 text-purple-500" />,
      category: "integration",
      complexity: "medium",
    },
    {
      id: "config-import-export",
      title: "Importador/Exportador de Configurações",
      description: "Migre configurações entre diferentes servidores facilmente",
      icon: <FileImport className="h-8 w-8 text-amber-500" />,
      category: "admin",
      complexity: "low",
    },
    {
      id: "log-analyzer",
      title: "Analisador de Logs",
      description: "Analise logs do servidor para detectar problemas e comportamentos suspeitos",
      icon: <BarChart2 className="h-8 w-8 text-cyan-500" />,
      category: "admin",
      complexity: "high",
    },
    {
      id: "admin-dashboard",
      title: "Dashboard de Administração",
      description: "Monitore seu servidor em tempo real com gráficos e estatísticas",
      icon: <Activity className="h-8 w-8 text-green-500" />,
      category: "admin",
      complexity: "high",
    },
    {
      id: "skill-editor",
      title: "Editor de Habilidades",
      description: "Ajuste parâmetros de habilidades com uma interface visual",
      icon: <Zap className="h-8 w-8 text-yellow-500" />,
      category: "database",
      complexity: "medium",
    },
    {
      id: "event-npc-generator",
      title: "Gerador de NPCs de Eventos",
      description: "Crie NPCs especiais para eventos com diálogos e recompensas personalizadas",
      icon: <Gift className="h-8 w-8 text-pink-500" />,
      category: "scripts",
      complexity: "low",
    },
    {
      id: "drop-editor",
      title: "Editor de Drops",
      description: "Configure drops de monstros de forma visual e intuitiva",
      icon: <Layers className="h-8 w-8 text-indigo-500" />,
      category: "database",
      complexity: "medium",
    },
    {
      id: "script-debugger",
      title: "Depurador de Scripts",
      description: "Teste e depure seus scripts antes de implementá-los no servidor",
      icon: <Code className="h-8 w-8 text-orange-500" />,
      category: "scripts",
      complexity: "high",
    },
    {
      id: "server-config",
      title: "Editor de Configurações do Servidor",
      description: "Edite arquivos de configuração do servidor com validação e sugestões",
      icon: <Settings className="h-8 w-8 text-slate-500" />,
      category: "admin",
      complexity: "medium",
    },
    {
      id: "packet-analyzer",
      title: "Analisador de Pacotes",
      description: "Analise pacotes de rede entre cliente e servidor para depuração",
      icon: <Cpu className="h-8 w-8 text-violet-500" />,
      category: "client",
      complexity: "high",
    },
    {
      id: "server-monitor",
      title: "Monitor de Servidor",
      description: "Monitore o status do servidor, uso de recursos e jogadores online",
      icon: <Server className="h-8 w-8 text-teal-500" />,
      category: "admin",
      complexity: "medium",
    },
    {
      id: "chatbot-generator",
      title: "Gerador de Chatbots",
      description: "Crie NPCs com diálogos dinâmicos baseados em IA",
      icon: <Bot className="h-8 w-8 text-blue-400" />,
      category: "scripts",
      complexity: "high",
    },
  ]

  const filteredTools = filter ? tools.filter((tool) => tool.category === filter) : tools

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "database":
        return "Banco de Dados"
      case "client":
        return "Cliente"
      case "scripts":
        return "Scripts"
      case "admin":
        return "Administração"
      case "integration":
        return "Integração"
      default:
        return category
    }
  }

  const getComplexityLabel = (complexity: string) => {
    switch (complexity) {
      case "low":
        return "Baixa"
      case "medium":
        return "Média"
      case "high":
        return "Alta"
      default:
        return complexity
    }
  }

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case "low":
        return "bg-green-950/50 text-green-500 border-green-800"
      case "medium":
        return "bg-amber-950/50 text-amber-500 border-amber-800"
      case "high":
        return "bg-red-950/50 text-red-500 border-red-800"
      default:
        return ""
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "database":
        return "bg-blue-950/50 text-blue-500 border-blue-800"
      case "client":
        return "bg-emerald-950/50 text-emerald-500 border-emerald-800"
      case "scripts":
        return "bg-orange-950/50 text-orange-500 border-orange-800"
      case "admin":
        return "bg-purple-950/50 text-purple-500 border-purple-800"
      case "integration":
        return "bg-cyan-950/50 text-cyan-500 border-cyan-800"
      default:
        return ""
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2 mb-6">
        <Button variant={filter === null ? "default" : "outline"} size="sm" onClick={() => setFilter(null)}>
          Todos
        </Button>
        <Button variant={filter === "client" ? "default" : "outline"} size="sm" onClick={() => setFilter("client")}>
          Cliente
        </Button>
        <Button variant={filter === "database" ? "default" : "outline"} size="sm" onClick={() => setFilter("database")}>
          Banco de Dados
        </Button>
        <Button variant={filter === "scripts" ? "default" : "outline"} size="sm" onClick={() => setFilter("scripts")}>
          Scripts
        </Button>
        <Button variant={filter === "admin" ? "default" : "outline"} size="sm" onClick={() => setFilter("admin")}>
          Administração
        </Button>
        <Button
          variant={filter === "integration" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("integration")}
        >
          Integração
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {filteredTools.map((tool) => (
          <Card
            key={tool.id}
            className="theme-card hover:border-card-hover-border transition-colors cursor-pointer"
            onClick={() => setSelectedTool(tool)}
          >
            <CardHeader className="flex flex-row items-start space-y-0 pb-2">
              <div className="flex items-center space-x-4">
                {tool.icon}
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {tool.title}
                    <Badge variant="outline" className={getCategoryColor(tool.category)}>
                      {getCategoryLabel(tool.category)}
                    </Badge>
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-2">{tool.description}</CardDescription>
              <div className="flex items-center mt-2">
                <span className="text-xs text-muted-foreground mr-2">Complexidade:</span>
                <Badge variant="outline" className={getComplexityColor(tool.complexity)}>
                  {getComplexityLabel(tool.complexity)}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={selectedTool !== null} onOpenChange={(open) => !open && setSelectedTool(null)}>
        <DialogContent className="sm:max-w-[600px] theme-card">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              {selectedTool?.icon}
              <span>{selectedTool?.title}</span>
              <Badge variant="outline" className={selectedTool ? getCategoryColor(selectedTool.category) : ""}>
                {selectedTool ? getCategoryLabel(selectedTool.category) : ""}
              </Badge>
            </DialogTitle>
            <DialogDescription>{selectedTool?.description}</DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <div className="space-y-4">
              <div className="flex items-center">
                <span className="font-medium mr-2">Complexidade de implementação:</span>
                <Badge variant="outline" className={selectedTool ? getComplexityColor(selectedTool.complexity) : ""}>
                  {selectedTool ? getComplexityLabel(selectedTool.complexity) : ""}
                </Badge>
              </div>

              <p className="text-sm text-muted-foreground">
                Esta ferramenta ainda não está implementada. Se você gostaria de ver esta funcionalidade adicionada ao
                rAthena Tools, por favor vote nela ou contribua com o desenvolvimento.
              </p>

              <div className="flex gap-2 mt-4">
                <Button variant="outline" className="flex-1">
                  Votar nesta ferramenta
                </Button>
                <Button className="flex-1">Contribuir</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
