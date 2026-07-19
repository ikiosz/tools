"use client"

import Link from "next/link"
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
      <div className="container mx-auto px-4 flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
        <p>Tools Help rAthena. Todos os direitos reservados. Desenvolvido por AlfheiM.</p>
        <nav className="flex items-center gap-4">
          <Link href="/privacidade" className="hover:text-foreground transition-colors">
            Política de Privacidade
          </Link>
          <span aria-hidden>·</span>
          <Link href="/termos" className="hover:text-foreground transition-colors">
            Termos de Uso
          </Link>
        </nav>
      </div>
    </footer>
  )
}
