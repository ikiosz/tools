import { NextResponse } from "next/server"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

// Cache de 6h: os dados são revalidados no servidor e servidos do cache para
// não estourar a cota da API do YouTube (10.000 unidades/dia no plano grátis).
export const revalidate = 21600

const API = "https://www.googleapis.com/youtube/v3"

// Como o YouTube não tem "categorias" próprias iguais às abas do site,
// classificamos por palavras-chave no título (melhor esforço).
function categorize(title: string): string[] {
  const t = title.toLowerCase()
  const cats: string[] = []
  if (/servidor|vps|m[aá]quina|hospedagem|runehost/.test(t)) cats.push("servidor")
  if (/custom|diff|fluxcp|tema|tela de login|loading|mapa|item|sprite|patch|cliente/.test(t))
    cats.push("customizacao")
  if (/ferramenta|tool|gerador|editor|convers|convert|calculad/.test(t)) cats.push("ferramentas")
  return cats
}

function formatViews(raw: unknown): string {
  const n = Number(raw)
  if (!Number.isFinite(n)) return ""
  if (n < 1000) return `${n} visualizações`
  if (n < 1_000_000)
    return `${(n / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil visualizações`
  return `${(n / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi de visualizações`
}

function relativeDate(iso?: string): string {
  if (!iso) return ""
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true, locale: ptBR })
  } catch {
    return ""
  }
}

export async function GET() {
  const key = process.env.YOUTUBE_API_KEY
  const handle = (process.env.YOUTUBE_CHANNEL_HANDLE || "HelprAthena").replace(/^@/, "")

  // Sem key configurada: o front usa a lista de fallback dele.
  if (!key) {
    return NextResponse.json({ ok: false, error: "missing_api_key", videos: [] })
  }

  try {
    // 1) Handle do canal -> playlist de uploads
    const chRes = await fetch(
      `${API}/channels?part=contentDetails&forHandle=${encodeURIComponent(handle)}&key=${key}`,
      { next: { revalidate } }
    )
    const chData = await chRes.json()
    const uploads = chData?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads
    if (!uploads) {
      return NextResponse.json({ ok: false, error: "channel_not_found", videos: [] })
    }

    // 2) Últimos vídeos da playlist de uploads
    const plRes = await fetch(
      `${API}/playlistItems?part=snippet,contentDetails&maxResults=12&playlistId=${uploads}&key=${key}`,
      { next: { revalidate } }
    )
    const plData = await plRes.json()
    const items: any[] = plData?.items || []
    const ids: string[] = items.map((i) => i?.contentDetails?.videoId).filter(Boolean)
    if (ids.length === 0) return NextResponse.json({ ok: true, videos: [] })

    // 3) Estatísticas (views) dos vídeos
    const vRes = await fetch(
      `${API}/videos?part=statistics,snippet&id=${ids.join(",")}&key=${key}`,
      { next: { revalidate } }
    )
    const vData = await vRes.json()
    const byId: Record<string, any> = {}
    for (const v of vData?.items || []) byId[v.id] = v

    const videos = ids.map((id) => {
      const item = items.find((i) => i?.contentDetails?.videoId === id)
      const v = byId[id]
      const title = v?.snippet?.title || item?.snippet?.title || ""
      return {
        id,
        title,
        category: categorize(title),
        views: formatViews(v?.statistics?.viewCount),
        publishedAt: relativeDate(v?.snippet?.publishedAt || item?.snippet?.publishedAt),
      }
    })

    return NextResponse.json({ ok: true, videos })
  } catch (error) {
    console.error("Erro ao buscar vídeos do YouTube:", error)
    return NextResponse.json({ ok: false, error: "fetch_failed", videos: [] })
  }
}
