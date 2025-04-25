"use client"

import Link from "next/link"
import Image from "next/image"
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
    <footer className="w-full border-t border-border bg-background py-4 mt-auto">
      <div className="container mx-auto px-4 flex items-center">

        <div className="flex-grow text-center text-sm text-muted-foreground">
          Tools Help rAthena. Todos os direitos reservados. Criado por AlfheiM/TKPorreta.
        </div>

        <div className="w-24 flex-shrink-0 flex justify-end items-center">
          <Link
            href="https://discord.gg/UNKKhdqyHx"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image src="/discord-logo.png" alt="Discord" width={20} height={20} className="text-[#5865F2]" />
            <span>Discord</span>
          </Link>
        </div>
      </div>
    </footer>
  )
}
