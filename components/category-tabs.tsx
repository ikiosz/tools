"use client"

import { ToolsSection } from "@/components/category/tools-section"
import { Emulators } from "@/components/category/emulators"
import { FileSection } from "@/components/category/file-section"
import { ServerClients } from "@/components/category/server-clients"
import { TutorialSection } from "@/components/category/tutorial-section"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LogIn } from "lucide-react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export function CategoryTabs() {
  const [activeTab, setActiveTab] = useState("tools")
  const router = useRouter()
  const { data: session, status } = useSession()
  const user = session?.user

  if (!user) {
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
    <Tabs defaultValue="tools" value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="tools">Ferramentas</TabsTrigger>
        <TabsTrigger value="servers">Servidor Original</TabsTrigger>
        <TabsTrigger value="emulators">Emuladores</TabsTrigger>
        <TabsTrigger value="files">Arquivos</TabsTrigger>
        <TabsTrigger value="tutorial">Tutorial</TabsTrigger>
      </TabsList>
      <TabsContent value="tools">
        <ToolsSection />
      </TabsContent>
      <TabsContent value="servers">
        <ServerClients />
      </TabsContent>
      <TabsContent value="emulators">
        <Emulators />
      </TabsContent>
      <TabsContent value="files">
        <FileSection />
      </TabsContent>
      <TabsContent value="tutorial">
        <TutorialSection />
      </TabsContent>
    </Tabs>
  )
}
