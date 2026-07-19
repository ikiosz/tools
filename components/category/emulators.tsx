"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Github, Star, GitFork, Code, BookOpen, MessageSquare } from "lucide-react"
import Link from "next/link"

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
    <div className="mt-6">
      <Card className="border">
        <CardHeader>
          <CardTitle>Emuladores de Servidor Ragnarok Online</CardTitle>
          <CardDescription>
            Emuladores de código aberto para criar e hospedar servidores de Ragnarok Online
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {emulators.map((emulator) => (
              <Card key={emulator.id} className="border overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-blue-500 to-purple-500"></div>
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
                      <span className="px-2 py-1 rounded bg-slate-700 text-xs">{emulator.language}</span>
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
                    <Link href={emulator.githubUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm">
                        <Github className="h-4 w-4 mr-1" /> GitHub
                      </Button>
                    </Link>
                    {emulator.websiteUrl && (
                      <Link href={emulator.websiteUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">
                          <Code className="h-4 w-4 mr-1" /> Site Oficial
                        </Button>
                      </Link>
                    )}
                    {emulator.docsUrl && (
                      <Link href={emulator.docsUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">
                          <BookOpen className="h-4 w-4 mr-1" /> Documentação
                        </Button>
                      </Link>
                    )}
                    {emulator.forumUrl && (
                      <Link href={emulator.forumUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">
                          <MessageSquare className="h-4 w-4 mr-1" /> Fórum
                        </Button>
                      </Link>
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
