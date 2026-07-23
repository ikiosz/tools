"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ExternalLink } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

// Interface para os vídeos
interface YouTubeVideo {
  id: string
  title: string
  category: string[]
  views: string
  publishedAt: string
}

// Lista de fallback: usada enquanto os vídeos do canal carregam e caso a
// API do YouTube não esteja configurada/disponível (assim nunca fica vazio).
const fallbackVideos: YouTubeVideo[] = [
  {
    id: "_euKcyyJjv0",
    title: "Como Aplicar um Diff no rAthena [Guia Completo]",
    category: ["customizacao"],
    views: "153 visualizações",
    publishedAt: "há 1 meses",
  },
  {
    id: "Xg7ADVJR6G8",
    title: "Como Acessar sua VPS Ragnarok na RuneHost (Passo a Passo Completo!)",
    category: ["customizacao"],
    views: "76 visualizações",
    publishedAt: "há 1 meses",
  },
  {
    id: "Tg7DjSNzams",
    title: "Como Instalar o FluxCP com Tema",
    category: ["customizacao"],
    views: "205 visualizações",
    publishedAt: "há 3 meses",
  },  
  {
    id: "fVer0gEotqc",
    title: "Adicionando Tela de Login e Loadings",
    category: ["customizacao"],
    views: "385 visualizações",
    publishedAt: "há 8 meses",
  },
  {
    id: "_AdpHoecJSo",
    title: "Adicionando Custom Mapa",
    category: ["customizacao"],
    views: "357 visualizações",
    publishedAt: "há 8 meses",
  },
  {
    id: "dqmDoHmuMH0",
    title: "Adicionado Custom Item 2025",
    category: ["customizacao"],
    views: "612 visualizações",
    publishedAt: "há 8 meses",
  },
  {
    id: "t_LdsAUN4nw",
    title: "Criando servidor de Ragnarok Online 2025 Parte#2",
    category: ["servidor"],
    views: "2,7 mil visualizações",
    publishedAt: "há 8 meses",
  },
  {
    id: "uKPtBYrsqpE",
    title: "Criando servidor de Ragnarok Online 2025 Parte#1",
    category: ["servidor"],
    views: "3,8 mil visualizações",
    publishedAt: "há 8 meses",
  },
]

export function TutorialSection() {
  const [activeTab, setActiveTab] = useState("todos")
  const [videos, setVideos] = useState<YouTubeVideo[]>(fallbackVideos)

  // Busca os vídeos direto do canal (via nossa rota /api/youtube/videos).
  // Se falhar ou não vier nada, mantém a lista de fallback.
  useEffect(() => {
    let ativo = true
    fetch("/api/youtube/videos")
      .then((r) => r.json())
      .then((data) => {
        if (ativo && data?.ok && Array.isArray(data.videos) && data.videos.length > 0) {
          setVideos(data.videos)
        }
      })
      .catch(() => {
        /* mantém o fallback */
      })
    return () => {
      ativo = false
    }
  }, [])

  // Filtrar vídeos por categoria
  const getFilteredVideos = () => {
    if (activeTab === "todos") return videos
    return videos.filter((video) => video.category.includes(activeTab))
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-xl">Tutoriais em Vídeo</CardTitle>
            <CardDescription className="text-sm">
              Aprenda a configurar e personalizar seu servidor Ragnarok Online
            </CardDescription>
          </div>
          <Link
            href="https://www.youtube.com/@HelprAthena"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs font-medium hover:underline"
          >
            <Image src="/youtube-logo.png" alt="YouTube" width={20} height={20} className="rounded-full" />
            Visitar Canal
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <Tabs defaultValue="todos" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4 h-8">
            <TabsTrigger value="todos" className="text-xs">
              Todos os Vídeos
            </TabsTrigger>
            <TabsTrigger value="servidor" className="text-xs">
              Criação de Servidor
            </TabsTrigger>
            <TabsTrigger value="customizacao" className="text-xs">
              Customização
            </TabsTrigger>
            <TabsTrigger value="ferramentas" className="text-xs">
              Ferramentas
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-0">
            {getFilteredVideos().length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Nenhum vídeo nesta categoria por enquanto.
              </p>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {getFilteredVideos().map((video) => (
                <div key={video.id} className="space-y-1">
                  <div className="relative aspect-video w-full overflow-hidden rounded-md">
                    <iframe
                      src={`https://www.youtube.com/embed/${video.id}`}
                      title={video.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute top-0 left-0 w-full h-full border-0"
                    ></iframe>
                  </div>
                  <h3 className="font-medium text-xs line-clamp-1">{video.title}</h3>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{video.views}</span>
                    <span>{video.publishedAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
