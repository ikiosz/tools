"use client"

import { CategoryTabs } from "@/components/category-tabs"
import { DiscordServerWidget } from "@/components/discord-server-widget"
import { StatisticsDisplay } from "@/components/statistics-display"
import { useTheme } from "next-themes"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

export default function Home() {
  const { theme } = useTheme()
  const [logoSrc, setLogoSrc] = useState("/logo-light.png") // Default to light logo
  const { t } = useTranslation()
  useEffect(() => {
    // Update logo source after component has mounted
    setLogoSrc(theme === "dark" ? "/logo-new.png" : "/logo-light.png")
  }, [theme])

  return (
    <main className="min-h-screen theme-gradient flex flex-col">
      <div className="container mx-auto px-4 py-8 flex-grow">
        <div className="flex flex-col items-center justify-center py-16 animate-fade-in-up">
          <div className="relative mb-8">
            <div className="absolute inset-0 -z-10 blur-3xl opacity-70 glow-primary rounded-full" />
            <Image
              src={logoSrc || "/placeholder.svg"}
              alt="Tools Help rAthena Logo"
              width={200}
              height={200}
              className="rounded-2xl drop-shadow-2xl"
            />
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-center mb-4 tracking-tight text-gradient">
            Tools Help rAthena
          </h1>
          <p className="text-lg md:text-xl text-center max-w-2xl mb-8 text-muted-foreground">
            {t("Home.subtitle")}
          </p>
          <DiscordServerWidget />
        </div>

        <CategoryTabs />
        <StatisticsDisplay />

        {/* Banner de publicidade */}
        <div className="flex justify-center my-8">
          <Link href="https://runehost.com.br" target="_blank" rel="noopener noreferrer">
            <Image
              src="/banner-ad.gif"
              alt="Sua loja aqui - Espaço para você anunciar o seu serviço"
              width={470}
              height={70}
              className="rounded hover:opacity-90 transition-opacity"
            />
          </Link>
        </div>
      </div>
    </main>
  )
}
