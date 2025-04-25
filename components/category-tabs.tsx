"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ClientTools } from "@/components/category/client-tools"
import { DatabaseTools } from "@/components/category/database-tools"
import { ScriptTools } from "@/components/category/script-tools"
import { ServerClients } from "@/components/category/server-clients"
import { Emulators } from "@/components/category/emulators"
import { FileSection } from "@/components/category/file-section"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LogIn } from "lucide-react"

export function CategoryTabs() {
  const [activeTab, setActiveTab] = useState("client")
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in
    const userJson = localStorage.getItem("user")
    setIsAuthenticated(!!userJson)
  }, [])

  if (!isAuthenticated) {
    return (
      <Card className="w-full">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <h2 className="text-2xl font-bold mb-4">Acesso Restrito</h2>
          <p className="text-center mb-6 max-w-md">
            Para acessar as ferramentas do Tools Help rAthena, você precisa fazer login ou criar uma conta.
          </p>
          <div className="flex gap-4">
            <Button onClick={() => router.push("/auth/login")}>
              <LogIn className="h-4 w-4 mr-2" /> Fazer Login
            </Button>
            <Button variant="outline" onClick={() => router.push("/auth/register")}>
              Criar Conta
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Tabs defaultValue="client" value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-7">
        <TabsTrigger value="client">Cliente</TabsTrigger>
        <TabsTrigger value="servers">Servidores</TabsTrigger>
        <TabsTrigger value="emulators">Emuladores</TabsTrigger>
        <TabsTrigger value="database">Database</TabsTrigger>
        <TabsTrigger value="scripts">Scripts</TabsTrigger>
        <TabsTrigger value="files">Arquivos</TabsTrigger>
        <TabsTrigger value="tutorials">Tutoriais</TabsTrigger>
      </TabsList>
      <TabsContent value="client">
        <ClientTools />
      </TabsContent>
      <TabsContent value="servers">
        <ServerClients />
      </TabsContent>
      <TabsContent value="emulators">
        <Emulators />
      </TabsContent>
      <TabsContent value="database">
        <DatabaseTools />
      </TabsContent>
      <TabsContent value="scripts">
        <ScriptTools />
      </TabsContent>
      <TabsContent value="files">
        <FileSection />
      </TabsContent>
      <TabsContent value="tutorials">
        <Card>
          <CardContent>Tutoriais ainda em construção</CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
