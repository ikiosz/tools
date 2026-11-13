"use client"

import { Crown, Eye, FileText, Users } from "lucide-react"
import { useEffect, useState } from "react"

interface Statistics {
  totalUsers: number
  totalFiles: number
  totalSupporters: number
  totalVisits: number
}

const fmt = (n: number | undefined) => (n ?? 0).toLocaleString("pt-BR")

export function StatisticsDisplay() {
  const [stats, setStats] = useState<Statistics | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    const run = async () => {
      try {
        // Registra a visita uma vez por sessão do navegador
        let registered: string | null = null
        try {
          registered = sessionStorage.getItem("visitRegistered")
        } catch {}
        if (!registered) {
          await fetch("/api/statistics/visit", { method: "POST" }).catch(() => {})
          try {
            sessionStorage.setItem("visitRegistered", "true")
          } catch {}
        }

        const res = await fetch("/api/statistics")
        if (!res.ok) throw new Error(String(res.status))
        const data = await res.json()
        if (alive) setStats(data)
      } catch (err) {
        console.error("Erro ao buscar estatísticas:", err)
        if (alive) setFailed(true)
      }
    }
    run()
    return () => {
      alive = false
    }
  }, [])

  // Se a API falhar, some discretamente em vez de mostrar um alerta vermelho
  if (failed) return null

  const items = [
    { label: "Usuários registrados", value: stats?.totalUsers, icon: Users },
    { label: "Visitas totais", value: stats?.totalVisits, icon: Eye },
    { label: "Apoiadores", value: stats?.totalSupporters, icon: Crown },
    { label: "Arquivos disponíveis", value: stats?.totalFiles, icon: FileText },
  ]

  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-xl border bg-card/60 backdrop-blur-sm md:grid-cols-4">
      {items.map(({ label, value, icon: Icon }, i) => (
        <div
          key={label}
          className={[
            "flex flex-col gap-1 p-5",
            i % 2 === 1 ? "border-l" : "",
            i >= 2 ? "border-t md:border-t-0" : "",
            i === 2 ? "md:border-l" : "",
          ].join(" ")}
        >
          <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Icon className="h-3.5 w-3.5" />
            {label}
          </dt>
          <dd className="font-display text-2xl font-bold tabular-nums tracking-tight">
            {stats ? fmt(value) : <span className="inline-block h-7 w-16 animate-pulse rounded bg-muted align-middle" />}
          </dd>
        </div>
      ))}
    </dl>
  )
}
