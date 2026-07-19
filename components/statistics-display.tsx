"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, Users, Crown, FileText } from "lucide-react"

interface Statistics {
  totalUsers: number
  totalFiles: number
  totalSupporters: number
  totalVisits: number
  totalDownloads: number
  dailyVisits: number
}

export function StatisticsDisplay() {
  const [stats, setStats] = useState<Statistics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [visitRegistered, setVisitRegistered] = useState(false)

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        // Verificar se já registramos a visita nesta sessão
        const hasRegisteredVisit = sessionStorage.getItem("visitRegistered")

        if (!hasRegisteredVisit) {
          // Registrar visita apenas uma vez por sessão
          await fetch("/api/statistics/visit", { method: "POST" })
          sessionStorage.setItem("visitRegistered", "true")
          setVisitRegistered(true)
        }

        // Buscar estatísticas
        const response = await fetch("/api/statistics")
        if (!response.ok) {
          throw new Error(`Erro ao buscar estatísticas: ${response.status}`)
        }
        const data = await response.json()
        setStats(data)
      } catch (err) {
        console.error("Erro ao buscar estatísticas:", err)
        setError(err instanceof Error ? err.message : "Erro desconhecido")
      } finally {
        setLoading(false)
      }
    }

    fetchStatistics()
  }, [])

  if (loading) {
    return <div className="mt-6 text-center">Carregando estatísticas...</div>
  }

  if (error) {
    return (
      <Alert variant="destructive" className="mt-6">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Erro</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!stats) {
    return null
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mt-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Usuários</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalUsers}</div>
          <p className="text-xs text-muted-foreground">Usuários registrados</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Visitantes</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalVisits || 0}</div>
          <p className="text-xs text-muted-foreground">Visitantes totais</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Apoiadores</CardTitle>
          <Crown className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalSupporters || 0}</div>
          <p className="text-xs text-muted-foreground">Apoiadores ativos</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Arquivos</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalFiles || 0}</div>
          <p className="text-xs text-muted-foreground">Arquivos disponíveis</p>
        </CardContent>
      </Card>
    </div>
  )
}
