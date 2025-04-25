"use client"

import Link from "next/link"
import { DiscIcon } from "lucide-react"
import { useEffect, useState } from "react"

export function Footer() {
  const [dailyVisitors, setDailyVisitors] = useState<number | null>(null)
  const [supporterCount, setSupporterCount] = useState<number | null>(null)
  const [memberCount, setMemberCount] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/statistics")
        if (!response.ok) {
          console.error("Erro ao buscar dados:", response.status, response.statusText)
          setError(`Erro ao buscar dados: ${response.status} ${response.statusText}`)
          return
        }

        try {
          const data = await response.json()
          setDailyVisitors(data.dailyVisitors || 0)
          setSupporterCount(data.supporterCount || 0)
          setMemberCount(data.memberCount || 0)
        } catch (jsonError) {
          console.error("Erro ao analisar JSON:", jsonError)
          setError("Erro ao analisar os dados recebidos do servidor.")
        }
      } catch (error) {
        console.error("Erro ao buscar dados:", error)
        setError("Ocorreu um erro ao tentar buscar os dados do servidor.")
      }
    }

    fetchData()
  }, [])

  return (
    <footer className="w-full border-t border-border bg-background py-6 mt-auto">
      <div className="container flex flex-col items-center justify-center gap-4 md:flex-row md:justify-between">
        <p className="text-center text-sm text-muted-foreground md:text-left">
          &copy; {new Date().getFullYear()} Tools Help rAthena. Todos os direitos reservados. Criado por AlfheiM/TKPorreta.
        </p>
        {error && <div className="text-center text-sm text-red-500">{error}</div>}
        <div className="flex gap-4 items-center">
          <Link
            href="https://discord.gg/UNKKhdqyHx"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
          >
            <DiscIcon className="h-4 w-4" /> Discord
          </Link>
        </div>
      </div>
    </footer>
  )
}