"use client"

import { Navbar } from "@/components/navbar"
import { CategoryTabs } from "@/components/category-tabs"
import { Footer } from "@/components/footer"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { DiscIcon as Discord } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { StatisticsDisplay } from "@/components/statistics-display"

export default function Home() {
  const { theme } = useTheme()
  const [logoSrc, setLogoSrc] = useState("/logo-light.png") // Default to light logo

  useEffect(() => {
    // Update logo source after component has mounted
    setLogoSrc(theme === "dark" ? "/logo-new.png" : "/logo-light.png")
  }, [theme])

  return (
    <main className="min-h-screen theme-gradient flex flex-col">
      <Navbar />
      <div className="container mx-auto px-4 py-8 flex-grow">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="mb-6">
            <Image
              src={logoSrc || "/placeholder.svg"}
              alt="Tools Help rAthena Logo"
              width={200}
              height={200}
              className="rounded-md"
            />
          </div>
          <h1 className="text-4xl font-bold text-center mb-4">Tools Help rAthena</h1>
          <p className="text-xl text-center max-w-2xl mb-6">
            Ferramentas para auxiliar administradores de servidores Ragnarok Online usando o emulador rAthena
          </p>
          <Link href="https://discord.gg/UNKKhdqyHx" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="flex items-center gap-2">
              <Discord className="h-5 w-5" />
              <span>Junte-se ao nosso Discord</span>
            </Button>
          </Link>
        </div>

        <CategoryTabs />
        <StatisticsDisplay />

        {/* Banner de publicidade */}
        <div className="flex justify-center my-8">
          <Link href="https://discord.gg/UNKKhdqyHx" target="_blank" rel="noopener noreferrer">
            <Image
              src="/banner-ad.png"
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
