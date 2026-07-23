"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { FileCode, Scissors, FileText } from "lucide-react"
import { ClientInfoGenerator } from "@/components/tools/clientinfo-generator"
import { LoginImageCutter } from "@/components/tools/login-image-cutter"
import { CsvConverter } from "@/components/tools/csv-converter"

type Tool = {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  status: "available" | "beta" | "soon"
  component: React.ReactNode
}

export function ClientTools() {
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)

  const tools: Tool[] = [
    {
      id: "clientinfo",
      title: "ClientInfo.xml",
      description: "Gerar arquivo clientinfo.xml para configuração do cliente",
      icon: <FileCode className="h-8 w-8 text-cyan-500" />,
      status: "available",
      component: <ClientInfoGenerator />,
    },
    {
      id: "login-image-cutter",
      title: "Recortador de Imagem de Login",
      description: "Recortar imagem de login em 12 partes para uso no cliente",
      icon: <Scissors className="h-8 w-8 text-purple-500" />,
      status: "available",
      component: <LoginImageCutter />,
    },
    {
      id: "csv-converter",
      title: "RO msgstringtable.csv Editor      ",
      description: "Editor de Arquivo CSV",
      icon: <FileText className="h-8 w-8 text-green-500" />,
      status: "available",
      component: <CsvConverter />,
    },
  ]

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12 mt-6">
        {tools.map((tool) => (
          <Card
            key={tool.id}
            className="group theme-card hover:border-card-hover-border hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 transition-all duration-200 cursor-pointer"
            onClick={() => setSelectedTool(tool)}
          >
            <CardHeader className="flex flex-row items-start space-y-0 pb-2">
              <div className="flex items-center space-x-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted/50 group-hover:bg-muted transition-colors">
                  {tool.icon}
                </span>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {tool.title}
                    {tool.status === "beta" && (
                      <Badge variant="outline" className="bg-amber-950/50 text-amber-500 border-amber-800">
                        BETA
                      </Badge>
                    )}
                    {tool.status === "soon" && (
                      <Badge variant="outline" className="bg-purple-950/50 text-purple-500 border-purple-800">
                        SOON
                      </Badge>
                    )}
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription>{tool.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={selectedTool !== null} onOpenChange={(open) => !open && setSelectedTool(null)}>
        <DialogContent className="sm:max-w-[900px] theme-card">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              {selectedTool?.icon}
              <span>{selectedTool?.title}</span>
              {selectedTool?.status === "beta" && (
                <Badge variant="outline" className="bg-amber-950/50 text-amber-500 border-amber-800">
                  BETA
                </Badge>
              )}
              {selectedTool?.status === "soon" && (
                <Badge variant="outline" className="bg-purple-950/50 text-purple-500 border-purple-800">
                  SOON
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>{selectedTool?.description}</DialogDescription>
          </DialogHeader>
          <div className="mt-4">{selectedTool?.component}</div>
        </DialogContent>
      </Dialog>
    </>
  )
}
