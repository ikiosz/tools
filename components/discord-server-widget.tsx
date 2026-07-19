"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Users } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"

interface DiscordServerData {
  name: string
  members: number
  online: number
  icon?: string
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
      } catch (e) {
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
    <Link href="https://discord.gg/UNKKhdqyHx" target="_blank" rel="noopener noreferrer" className="block">
      <Card className="p-4 hover:bg-accent/50 transition-colors cursor-pointer border-2 hover:border-primary/20 max-w-md mx-auto">
        <div className="flex items-center gap-4">
          {/* Server Icon */}
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center">
            <Image
              src="/logo-new.png"
              alt="Discord Server Icon"
              width={48}
              height={48}
              className="rounded-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.style.display = "none"
              }}
            />
            <div className="absolute inset-0 bg-primary/20 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-primary" />
            </div>
          </div>

          {/* Server Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm text-foreground truncate">{serverData.name}</h3>
            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span>{serverData.online.toLocaleString()} Online</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>{serverData.members.toLocaleString()} Membros</span>
              </div>
            </div>
          </div>

          {/* Join Button */}
          <Button size="sm" className="bg-[#5865F2] hover:bg-[#4752C4] text-white px-4 py-2 text-sm font-medium">
            Entrar
          </Button>
        </div>
      </Card>
    </Link>
  )
}
