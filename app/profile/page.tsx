"use client"

import { useSession } from "next-auth/react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, Clock, MapPin, Globe, Smartphone, Monitor, Crown, Star } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface LoginHistoryItem {
  ip: string
  login_date: string
  location?: string
  device_info?: string
}

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const [loginHistory, setLoginHistory] = useState<LoginHistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function fetchLoginHistory() {
      if (session?.user?.id) {
        try {
          const response = await fetch(`/api/users/${session.user.id}/login-history`)
          if (response.ok) {
            const data = await response.json()
            setLoginHistory(data.loginHistory || [])
          }
        } catch (error) {
          console.error("Erro ao buscar histórico de login:", error)
        } finally {
          setIsLoading(false)
        }
      }
    }

    if (session) {
      fetchLoginHistory()
    } else if (status !== "loading") {
      setIsLoading(false)
    }
  }, [session, status])

  // Função para formatar a data relativa
  function formatRelativeTime(dateString: string): string {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffSec = Math.floor(diffMs / 1000)
    const diffMin = Math.floor(diffSec / 60)
    const diffHour = Math.floor(diffMin / 60)
    const diffDay = Math.floor(diffHour / 24)

    if (diffSec < 60) {
      return "agora mesmo"
    } else if (diffMin < 60) {
      return `há ${diffMin} ${diffMin === 1 ? "minuto" : "minutos"}`
    } else if (diffHour < 24) {
      return `há ${diffHour} ${diffHour === 1 ? "hora" : "horas"}`
    } else if (diffDay < 30) {
      return `há ${diffDay} ${diffDay === 1 ? "dia" : "dias"}`
    } else {
      return date.toLocaleDateString()
    }
  }

  // Função para renderizar o ícone do dispositivo
  function getDeviceIcon(deviceInfo: string | undefined) {
    if (!deviceInfo) return <Globe className="h-3.5 w-3.5" />

    if (deviceInfo.toLowerCase().includes("mobile")) {
      return <Smartphone className="h-3.5 w-3.5" />
    } else {
      return <Monitor className="h-3.5 w-3.5" />
    }
  }

  // Sem sessão: manda para o login (antes mostrava "Perfil de undefined")
  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
  }, [status, router])

  if (status !== "authenticated") {
    return (
      <main className="container flex justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </main>
    )
  }

  const lastAccess = loginHistory[0]?.login_date ? new Date(loginHistory[0].login_date) : new Date()

  return (
    <main className="container">
      <div>
        <PageHeader
          eyebrow="Minha conta"
          icon={<Shield />}
          title={session?.user?.name}
          description={
            <span className="flex flex-wrap items-center gap-2">
              {session?.user?.email}
              {session?.user?.is_premium && (
                <Badge className="border-none bg-gradient-to-r from-amber-500 to-yellow-300 text-black">
                  <Crown className="mr-1 h-3 w-3" /> Premium
                </Badge>
              )}
            </span>
          }
          actions={
            !session?.user?.is_premium && (
              <Button onClick={() => router.push("/plans")}>
                <Star className="h-4 w-4" /> Seja apoiador
              </Button>
            )
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-card/70">
            <CardHeader>
              <CardTitle className="text-lg">Informações da Conta</CardTitle>
              <CardDescription>Detalhes sobre sua conta</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-2">
                <div>
                  <span className="text-sm font-medium">Nome:</span>
                  <p>{session?.user?.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium">Email:</span>
                  <p>{session?.user?.email}</p>
                </div>
                <div>
                  <span className="text-sm font-medium">Tipo de Conta:</span>
                  <p>{session?.user?.is_premium ? "Premium" : "Free"}</p>
                </div>
                <div>
                  <span className="text-sm font-medium">Função:</span>
                  <p>{session?.user?.role === "admin" ? "Administrador" : "Usuário"}</p>
                </div>
              </div>
              <Button variant="outline" onClick={() => router.push("/settings")}>
                Editar Perfil
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card/70">
            <CardHeader>
              <CardTitle className="text-lg">Segurança da Conta</CardTitle>
              <CardDescription>Informações de acesso e segurança</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <span className="text-sm font-medium">Último Acesso:</span>
                  <p className="flex items-center gap-1">
                    <Clock className="h-4 w-4" /> {lastAccess.toLocaleString("pt-BR")}
                  </p>
                </div>

                <div>
                  <span className="text-sm font-medium">Últimos IPs de Conexão:</span>
                  {isLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : loginHistory.length > 0 ? (
                    <div className="mt-2 space-y-3">
                      {loginHistory.map((login, index) => (
                        <div
                          key={index}
                          className={`p-3 rounded-md ${
                            index === 0
                              ? "border border-primary/30 bg-primary/5"
                              : "border bg-muted/40"
                          }`}
                        >
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="font-medium flex items-center gap-1 cursor-help">
                                  <Globe className="h-4 w-4 text-primary" />
                                  <span>{login.ip}</span>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Endereço IP de conexão</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <div className="mt-1 text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{formatRelativeTime(login.login_date)}</span>
                            <span className="text-xs opacity-70">({new Date(login.login_date).toLocaleString()})</span>
                          </div>

                          {login.location && (
                            <div className="mt-1 text-sm text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              <span>{login.location}</span>
                            </div>
                          )}

                          {login.device_info && (
                            <div className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
                              {getDeviceIcon(login.device_info)}
                              <span>{login.device_info}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground mt-2">Nenhum histórico de login disponível.</p>
                  )}
                </div>

                <Button variant="outline" className="w-full" onClick={() => router.push("/settings")}>
                  <Shield className="h-4 w-4 mr-2" /> Configurações de Segurança
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
