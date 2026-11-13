"use client"

import { DISCORD_URL, DiscordIcon } from "@/components/brand"
import { ArrowUpRight } from "lucide-react"
import { useEffect, useState } from "react"

interface DiscordServerData {
  name: string
  members: number
  online: number
}

export function DiscordServerWidget() {
  // Valores de reserva, exibidos só se o Discord estiver indisponível.
  const [serverData, setServerData] = useState<DiscordServerData>({
    name: "Help rAthena",
    members: 932,
    online: 200,
  })

  useEffect(() => {
    let ativo = true

    const fetchDiscord = async () => {
      try {
        const res = await fetch("/api/discord-stats")
        const data = await res.json()
        if (ativo && data?.members != null) {
          setServerData({
            name: data.name || "Help rAthena",
            members: data.members,
            online: data.online ?? 0,
          })
        }
      } catch {
        // mantém os valores de reserva
      }
    }

    // Busca a contagem real do Discord e atualiza a cada 5 minutos.
    fetchDiscord()
    const interval = setInterval(fetchDiscord, 5 * 60 * 1000)

    return () => {
      ativo = false
      clearInterval(interval)
    }
  }, [])

  return (
    <a
      href={DISCORD_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-3 rounded-full border bg-card/70 py-1.5 pl-1.5 pr-4 text-sm shadow-sm backdrop-blur transition-colors hover:border-[#5865F2]/50 hover:bg-card"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5865F2] text-white">
        <DiscordIcon className="h-4 w-4" />
      </span>
      <span className="flex items-center gap-3">
        <span className="font-semibold">{serverData.name}</span>
        <span className="hidden items-center gap-1.5 text-muted-foreground sm:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          {serverData.online.toLocaleString("pt-BR")} online
        </span>
        <span className="text-muted-foreground">· {serverData.members.toLocaleString("pt-BR")} membros</span>
      </span>
      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
    </a>
  )
}
