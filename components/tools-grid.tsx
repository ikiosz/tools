"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FileText, ShoppingBag, Package, Gift, FileCode } from "lucide-react"
import { NpcQuestGenerator } from "@/components/tools/npc-quest-generator"
import { ShopGenerator } from "@/components/tools/shop-generator"
import { BarterShopGenerator } from "@/components/tools/barter-shop-generator"
import { MobDbGenerator } from "@/components/tools/mob-db-generator"
import { ItemDbGenerator } from "@/components/tools/item-db-generator"
import { ClientInfoGenerator } from "@/components/tools/clientinfo-generator"

type Tool = {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  status: "available" | "beta" | "soon"
  component: React.ReactNode
}

export function ToolsGrid() {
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
      status: "beta",
      component: <BarterShopGenerator />,
    },
    {
      id: "mob-db",
      title: "Criador de Mob DB",
      description: "Criar um novo mob com atributos e especificações personalizadas",
      icon: <Package className="h-8 w-8 text-orange-500" />,
      status: "available",
      component: <MobDbGenerator />,
    },
    {
      id: "item-db",
      title: "Criador de Item DB",
      description: "Criar novos itens para seu servidor",
      icon: <Gift className="h-8 w-8 text-pink-500" />,
      status: "available",
      component: <ItemDbGenerator />,
    },
    {
      id: "clientinfo",
      title: "ClientInfo.xml",
      description: "Gerar arquivo clientinfo.xml para configuração do cliente",
      icon: <FileCode className="h-8 w-8 text-cyan-500" />,
      status: "available",
      component: <ClientInfoGenerator />,
    },
  ]

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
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
                  <CardTitle className="flex items-center gap-2">{tool.title}</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-muted-foreground">{tool.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={selectedTool !== null} onOpenChange={(open) => !open && setSelectedTool(null)}>
        <DialogContent className="sm:max-w-[900px] bg-slate-900 border-slate-800">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              {selectedTool?.icon}
              <span>{selectedTool?.title}</span>
            </DialogTitle>
            <DialogDescription>{selectedTool?.description}</DialogDescription>
          </DialogHeader>
          <div className="mt-4">{selectedTool?.component}</div>
        </DialogContent>
      </Dialog>
    </>
  )
}
