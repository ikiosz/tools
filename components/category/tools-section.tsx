"use client"

import type React from "react"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  Package,
  Gift,
  Globe,
  Languages,
  FileCode,
  Scissors,
  FileText,
  ShoppingBag,
  ArrowRightLeft,
  MapPin,
  Settings,
  CreditCard,
  Code,
  Search,
  ArrowUpRight,
} from "lucide-react"
import { MobDbGenerator } from "@/components/tools/mob-db-generator"
import { ItemDbGenerator } from "@/components/tools/item-db-generator"
import { MobDbTranslator } from "@/components/tools/mob-db-translator"
import { ItemDbTranslator } from "@/components/tools/item-db-translator"
import { ClientInfoGenerator } from "@/components/tools/clientinfo-generator"
import { LoginImageCutter } from "@/components/tools/login-image-cutter"
import { CsvConverter } from "@/components/tools/csv-converter"
import { NpcQuestGenerator } from "@/components/tools/npc-quest-generator"
import { ShopGenerator } from "@/components/tools/shop-generator"
import { BarterShopGenerator } from "@/components/tools/barter-shop-generator"
import { ScriptTranslator } from "@/components/tools/script-translator"
import { NpcTeleporterGenerator } from "@/components/tools/npc-teleporter-generator"
import DropRateConfigurator from "@/components/tools/drop-rate-configurator"
import CashShopGenerator from "@/components/tools/cash-shop-generator"
import { YamlValidator } from "@/components/tools/yaml-validator"

type Tool = {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  status: "available" | "beta" | "soon"
  component: React.ReactNode
}

export function ToolsSection() {
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)
  const [query, setQuery] = useState("")

  const tools: Tool[] = [
    {
      id: "barter-shop",
      title: "Barter Shop",
      description: "Sua barter shop de um jeito descomplicado .yml",
      icon: <ShoppingBag className="h-5 w-5 text-yellow-500" />,
      status: "available",
      component: <BarterShopGenerator />,
    },
    {
      id: "cash-shop",
      title: "Cash Shop Generator",
      description: "Crie seu arquivo item_cash_db.yml facilmente",
      icon: <CreditCard className="h-5 w-5 text-emerald-500" />,
      status: "available",
      component: <CashShopGenerator />,
    },
    {
      id: "clientinfo",
      title: "Gerador de Clientinfo.xml",
      description: "Gerar arquivo clientinfo.xml para configuração do cliente",
      icon: <FileCode className="h-5 w-5 text-cyan-500" />,
      status: "available",
      component: <ClientInfoGenerator />,
    },
    {
      id: "item-db",
      title: "Criador de Item DB",
      description: "Criar novos itens para seu servidor",
      icon: <Gift className="h-5 w-5 text-pink-500" />,
      status: "available",
      component: <ItemDbGenerator />,
    },
    {
      id: "mob-db",
      title: "Criador de Mob DB",
      description: "Criar um novo mob com atributos e especificações personalizadas",
      icon: <Package className="h-5 w-5 text-orange-500" />,
      status: "available",
      component: <MobDbGenerator />,
    },
    {
      id: "dynamic-shop",
      title: "Loja de Item",
      description: "Crie sua loja de itens ou de cash de um jeito simples!",
      icon: <ShoppingBag className="h-5 w-5 text-green-500" />,
      status: "available",
      component: <ShopGenerator />,
    },
    {
      id: "npc-quest",
      title: "NPC de Quest",
      description: "Criar um novo NPC de Quest",
      icon: <FileText className="h-5 w-5 text-blue-500" />,
      status: "available",
      component: <NpcQuestGenerator />,
    },
    {
      id: "npc-teleporter",
      title: "NPC Teleportador",
      description: "Crie um NPC teleportador com múltiplos destinos",
      icon: <MapPin className="h-5 w-5 text-cyan-500" />,
      status: "available",
      component: <NpcTeleporterGenerator />,
    },
    {
      id: "login-image-cutter",
      title: "Recortador de Imagem de Login",
      description: "Recortar imagem de login em 12 partes para uso no cliente",
      icon: <Scissors className="h-5 w-5 text-purple-500" />,
      status: "available",
      component: <LoginImageCutter />,
    },
    {
      id: "csv-converter",
      title: "Editor de msgstringtable",
      description: "Edite o msgstringtable.txt do cliente sem quebrar os acentos",
      icon: <FileText className="h-5 w-5 text-green-500" />,
      status: "available",
      component: <CsvConverter />,
    },
    {
      id: "item-db-translator",
      title: "Tradutor Item DB",
      description: "Traduzir nomes de itens em arquivos item_db.yml",
      icon: <Languages className="h-5 w-5 text-green-500" />,
      status: "available",
      component: <ItemDbTranslator />,
    },
    {
      id: "mob-db-translator",
      title: "Tradutor Mob DB",
      description: "Traduzir nomes de monstros em arquivos mob_db.yml",
      icon: <Globe className="h-5 w-5 text-blue-500" />,
      status: "available",
      component: <MobDbTranslator />,
    },
    {
      id: "script-translator",
      title: "Tradutor de Scripts",
      description: "Traduza scripts de inglês para português",
      icon: <ArrowRightLeft className="h-5 w-5 text-purple-500" />,
      status: "available",
      component: <ScriptTranslator />,
    },
    {
      id: "drop-rate-configurator",
      title: "Configurador de Taxas de Drop",
      description: "Configure facilmente as taxas de drop do seu servidor Ragnarok Online",
      icon: <Settings className="h-5 w-5 text-indigo-500" />,
      status: "available",
      component: <DropRateConfigurator />,
    },
    {
      id: "yaml-validator",
      title: "Validador YAML",
      description: "Valide a sintaxe de arquivos YAML e detecte erros",
      icon: <Code className="h-5 w-5 text-purple-500" />,
      status: "available",
      component: <YamlValidator />,
    },
  ]

  const q = query.trim().toLowerCase()
  const visible = q
    ? tools.filter((t) => `${t.title} ${t.description}`.toLowerCase().includes(q))
    : tools

  return (
    <>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {visible.length} {visible.length === 1 ? "ferramenta" : "ferramentas"}
        </p>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar ferramenta..."
            className="h-10 bg-card/60 pl-9"
            aria-label="Buscar ferramenta"
          />
        </div>
      </div>

      {visible.length === 0 && (
        <div className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
          Nenhuma ferramenta encontrada para &quot;{query}&quot;.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => setSelectedTool(tool)}
            className="group relative flex items-start gap-4 rounded-xl border bg-card/70 p-5 text-left backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-lg hover:shadow-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border bg-background/80 transition-colors group-hover:border-primary/30">
              {tool.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate font-semibold leading-tight">{tool.title}</span>
                {tool.status === "beta" && (
                  <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 px-1.5 py-0 text-[10px] text-amber-500">
                    BETA
                  </Badge>
                )}
                {tool.status === "soon" && (
                  <Badge variant="outline" className="border-purple-500/40 bg-purple-500/10 px-1.5 py-0 text-[10px] text-purple-500">
                    EM BREVE
                  </Badge>
                )}
              </span>
              <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-muted-foreground">
                {tool.description}
              </span>
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
          </button>
        ))}
      </div>

      <Dialog open={selectedTool !== null} onOpenChange={(open) => !open && setSelectedTool(null)}>
        <DialogContent className="sm:max-w-[900px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border bg-background">{selectedTool?.icon}</span>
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
