// components/AuthDebug.tsx
"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function AuthDebug() {
  const { data: session, status } = useSession()
  const [envInfo, setEnvInfo] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchEnvInfo() {
      try {
        const res = await fetch("/api/auth/debug-info")
        const data = await res.json()
        setEnvInfo(data)
      } catch (error) {
        console.error("Erro ao buscar informações de ambiente:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchEnvInfo()
  }, [])

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Diagnóstico de Autenticação</h1>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Status da Sessão</CardTitle>
            <CardDescription>Informações sobre o estado atual da autenticação</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <strong>Status:</strong> {status}
              </div>
              {session && (
                <>
                  <div>
                    <strong>Usuário:</strong> {session.user?.name}
                  </div>
                  <div>
                    <strong>Email:</strong> {session.user?.email}
                  </div>
                  <div>
                    <strong>Provedor:</strong> {session.user?.provider || "N/A"}
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Informações de Ambiente</CardTitle>
            <CardDescription>Configurações relevantes para autenticação</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div>Carregando informações...</div>
            ) : envInfo ? (
              <div className="space-y-2">
                <div>
                  <strong>URL Base:</strong> {envInfo.baseUrl}
                </div>
                <div>
                  <strong>NODE_ENV:</strong> {envInfo.nodeEnv}
                </div>
                <div>
                  <strong>Discord Client ID configurado:</strong> {envInfo.discordClientIdConfigured ? "Sim" : "Não"}
                </div>
                <div>
                  <strong>Google Client ID configurado:</strong> {envInfo.googleClientIdConfigured ? "Sim" : "Não"}
                </div>
                <div>
                  <strong>NEXTAUTH_URL configurado:</strong> {envInfo.nextAuthUrlConfigured ? "Sim" : "Não"}
                </div>
                <div>
                  <strong>VERCEL_URL configurado:</strong> {envInfo.vercelUrlConfigured ? "Sim" : "Não"}
                </div>
              </div>
            ) : (
              <div>Erro ao carregar informações de ambiente</div>
            )}
          </CardContent>
          <CardFooter>
            <Button onClick={() => window.location.reload()}>Atualizar</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}