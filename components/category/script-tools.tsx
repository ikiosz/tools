"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { FileText, ShoppingBag, ArrowRightLeft, MapPin } from "lucide-react"
// Make sure the import path is correct
import { NpcQuestGenerator } from "@/components/tools/npc-quest-generator"
import { ShopGenerator } from "@/components/tools/shop-generator"
import { BarterShopGenerator } from "@/components/tools/barter-shop-generator"
import { ScriptTranslator } from "@/components/tools/script-translator"
import { NpcTeleporterGenerator } from "@/components/tools/npc-teleporter-generator"

type Tool = {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  status: "available" | "beta" | "soon"
  component: React.ReactNode
}

export function ScriptTools() {
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)

  const tools: Tool[] = [
    {
      id: "npc-quest",
      title: "NPC de Quest",
      description: "Criar um novo NPC de Quest",
      icon: <FileText className="h-8 w-8 text-blue-500" />,
      status: "available",
      component: <NpcQuestGenerator />,
    },
    {
      id: "dynamic-shop",
      title: "Loja de Item",
      description: "Crie sua loja de itens ou de cash de um jeito simples!",
      icon: <ShoppingBag className="h-8 w-8 text-green-500" />,
      status: "available",
      component: <ShopGenerator />,
    },
    {
      id: "barter-shop",
      title: "Barter Shop",
      description: "Sua barter shop de um jeito descomplicado .yml",
      icon: <ShoppingBag className="h-8 w-8 text-yellow-500" />,
      status: "available",
      component: <BarterShopGenerator />,
    },
    {
      id: "script-translator",
      title: "Tradutor de Scripts",
      description: "Traduza scripts de inglês para português",
      icon: <ArrowRightLeft className="h-8 w-8 text-purple-500" />,
      status: "available",
      component: <ScriptTranslator />,
    },
    {
      id: "npc-teleporter",
      title: "NPC Teleportador",
      description: "Crie um NPC teleportador com múltiplos destinos",
      icon: <MapPin className="h-8 w-8 text-cyan-500" />,
      status: "available",
      component: <NpcTeleporterGenerator />,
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
