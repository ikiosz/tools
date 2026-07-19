"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Database, Server, Bot, FileCode, Zap } from "lucide-react"
import Link from "next/link"

export function IntegrationsSection() {
  const integrations = [
    {
      id: "mysql",
      title: "MySQL/MariaDB",
      description: "Conecte-se diretamente ao banco de dados do seu servidor rAthena",
      icon: <Database className="h-8 w-8 text-blue-500" />,
      status: "coming-soon",
    },
    {
      id: "api",
      title: "API rAthena",
      description: "Integre com a API do rAthena para gerenciar seu servidor remotamente",
      icon: <Server className="h-8 w-8 text-green-500" />,
      status: "planned",
    },
    {
      id: "discord",
      title: "Discord Bot",
      description: "Crie um bot para gerenciar seu servidor diretamente pelo Discord",
      icon: <Bot className="h-8 w-8 text-indigo-500" />,
      status: "planned",
    },
    {
      id: "github",
      title: "GitHub/GitLab",
      description: "Sincronize seus scripts e configurações com repositórios Git",
      icon: <FileCode className="h-8 w-8 text-purple-500" />,
      status: "coming-soon",
    },
    {
      id: "openai",
      title: "OpenAI",
      description: "Use IA para gerar scripts, diálogos e conteúdo para seu servidor",
      icon: <Zap className="h-8 w-8 text-yellow-500" />,
      status: "planned",
    },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "coming-soon":
        return (
          <Badge variant="outline" className="bg-green-950/50 text-green-500 border-green-800">
            Em breve
          </Badge>
        )
      case "planned":
        return (
          <Badge variant="outline" className="bg-blue-950/50 text-blue-500 border-blue-800">
            Planejado
          </Badge>
        )
      default:
        return null
    }
  }

  return (
    <div className="py-8">
      <div className="flex flex-col items-center justify-center mb-8">
        <h2 className="text-3xl font-bold text-center mb-4">Integrações</h2>
        <p className="text-lg text-center max-w-2xl mb-6">
          Conecte o rAthena Tools com outras plataformas e serviços para expandir suas funcionalidades
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {integrations.map((integration) => (
          <Card key={integration.id} className="theme-card hover:border-card-hover-border transition-colors">
            <CardHeader className="flex flex-row items-start space-y-0 pb-2">
              <div className="flex items-center space-x-4">
                {integration.icon}
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {integration.title}
                    {getStatusBadge(integration.status)}
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-4">{integration.description}</CardDescription>
              <Button variant="outline" size="sm" disabled={true}>
                {integration.status === "coming-soon" ? "Em breve" : "Planejado"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-center">
        <Link href="/suggestions">
          <Button>Ver todas as sugestões e integrações</Button>
        </Link>
      </div>
    </div>
  )
}
