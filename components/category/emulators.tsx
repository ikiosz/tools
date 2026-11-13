"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Github, Star, GitFork, Code, BookOpen, MessageSquare } from "lucide-react"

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

export function Emulators() {
  // Lista de emuladores
  const emulators: Emulator[] = [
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
  ]

  return (
    <div>
      <Card className="bg-card/70 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Emuladores de Servidor Ragnarok Online</CardTitle>
          <CardDescription>
            Emuladores de código aberto para criar e hospedar servidores de Ragnarok Online
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {emulators.map((emulator) => (
              <Card key={emulator.id} className="overflow-hidden bg-background/60 transition-colors hover:border-primary/40">
                <div className="h-1 bg-brand"></div>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="flex items-center gap-2">
                      {emulator.name}
                      <Badge
                        variant="outline"
                        className={
                          emulator.status === "active"
                            ? "bg-green-950/20 text-green-500 border-green-800"
                            : emulator.status === "maintenance"
                              ? "bg-amber-950/20 text-amber-500 border-amber-800"
                              : "bg-red-950/20 text-red-500 border-red-800"
                        }
                      >
                        {emulator.status === "active"
                          ? "Ativo"
                          : emulator.status === "maintenance"
                            ? "Manutenção"
                            : "Descontinuado"}
                      </Badge>
                    </CardTitle>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="px-2 py-1 rounded bg-muted text-xs font-medium">{emulator.language}</span>
                      <span className="flex items-center">
                        <Star className="h-3.5 w-3.5 mr-1 text-yellow-500" />
                        {emulator.stars}
                      </span>
                      <span className="flex items-center">
                        <GitFork className="h-3.5 w-3.5 mr-1 text-blue-500" />
                        {emulator.forks}
                      </span>
                    </div>
                  </div>
                  <CardDescription>{emulator.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground mb-4">Última atualização: {emulator.lastUpdate}</div>

                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" asChild>
                          <a href={emulator.githubUrl} target="_blank" rel="noopener noreferrer">
                            <Github className="h-4 w-4 " /> GitHub
                          </a>
                        </Button>
                    {emulator.websiteUrl && (
                      <Button variant="outline" size="sm" asChild>
                          <a href={emulator.websiteUrl} target="_blank" rel="noopener noreferrer">
                            <Code className="h-4 w-4 " /> Site Oficial
                          </a>
                        </Button>
                    )}
                    {emulator.docsUrl && (
                      <Button variant="outline" size="sm" asChild>
                          <a href={emulator.docsUrl} target="_blank" rel="noopener noreferrer">
                            <BookOpen className="h-4 w-4 " /> Documentação
                          </a>
                        </Button>
                    )}
                    {emulator.forumUrl && (
                      <Button variant="outline" size="sm" asChild>
                          <a href={emulator.forumUrl} target="_blank" rel="noopener noreferrer">
                            <MessageSquare className="h-4 w-4 " /> Fórum
                          </a>
                        </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
