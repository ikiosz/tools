"use client"

import { useEffect, useState } from "react"
import { YOUTUBE_URL } from "@/components/brand"
import { ExternalLink, Play, Youtube } from "lucide-react"

const CATEGORIES = [
  { value: "todos", label: "Todos" },
  { value: "servidor", label: "Criação de servidor" },
  { value: "customizacao", label: "Customização" },
  { value: "ferramentas", label: "Ferramentas" },
]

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
  const [playing, setPlaying] = useState<string | null>(null)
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

  const filtered = getFilteredVideos()

  return (
    <div className="w-full">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="inline-flex gap-1 rounded-lg border bg-card/70 p-1" role="tablist" aria-label="Categorias de tutoriais">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                role="tab"
                aria-selected={activeTab === c.value}
                onClick={() => setActiveTab(c.value)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeTab === c.value
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <a
          href={YOUTUBE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <Youtube className="h-4 w-4 text-red-500" />
          Visitar canal
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {filtered.length === 0 && (
        <p className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
          Nenhum vídeo nesta categoria por enquanto.
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((video) => (
          <article key={video.id} className="group flex flex-col overflow-hidden rounded-xl border bg-card/70">
            <div className="relative aspect-video w-full overflow-hidden bg-muted">
              {playing === video.id ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(video.id)}
                  className="absolute inset-0 h-full w-full"
                  aria-label={`Assistir: ${video.title}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/35">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </span>
                </button>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-4">
              <h3 className="line-clamp-2 font-sans text-sm font-semibold leading-snug">{video.title}</h3>
              <div className="mt-auto flex justify-between text-xs text-muted-foreground">
                <span>{video.views}</span>
                <span>{video.publishedAt}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
