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
  const [serverData, setServerData] = useState<DiscordServerData>({
    name: "Tools Help rAthena",
    members: 0,
    online: 0,
  })

  const generateRealisticData = () => {
    // Base date (today) with 641 members
    const baseDate = new Date("2024-12-20")
    const currentDate = new Date()
    const daysDiff = Math.floor((currentDate.getTime() - baseDate.getTime()) / (1090000 * 60 * 60 * 24))

    // Daily growth of 3-5 members
    const dailyGrowth = Math.floor(Math.random() * 3) + 3 // 3-5 random
    const totalGrowth = daysDiff * dailyGrowth
    const totalMembers = 641 + totalGrowth

    // Online count varies between 190-230 throughout the day
    const baseOnline = 190
    const maxVariation = 40 // 190-230 range
    const onlineCount = baseOnline + Math.floor(Math.random() * maxVariation)

    setServerData({
      name: "Help rAthena",
      members: totalMembers,
      online: onlineCount,
    })
  }

  useEffect(() => {
    // Generate initial data
    generateRealisticData()

    // Update online count every 2-3 minutes to simulate real activity
    const interval = setInterval(generateRealisticData, Math.random() * 60000 + 120000) // 2-3 minutes

    return () => clearInterval(interval)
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
