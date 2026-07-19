"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search } from "lucide-react"
import { NPC_TYPES, NPC_CATEGORIES, type NpcType } from "@/lib/npc-types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

interface NpcTypeSelectorProps {
  onSelectNpc: (npcType: NpcType) => void
  selectedNpcId?: string
}

export function NpcTypeSelector({ onSelectNpc, selectedNpcId }: NpcTypeSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [filteredNpcs, setFilteredNpcs] = useState<NpcType[]>(Object.values(NPC_TYPES))

  // Filtrar NPCs com base na pesquisa e categoria
  useEffect(() => {
    let filtered = Object.values(NPC_TYPES)

    // Filtrar por categoria se uma estiver selecionada
    if (activeCategory) {
      filtered = filtered.filter((npc) => npc.category === activeCategory)
    }

    // Filtrar por termo de pesquisa
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (npc) =>
          npc.name.toLowerCase().includes(term) ||
          npc.description.toLowerCase().includes(term) ||
          npc.keywords.some((keyword) => keyword.toLowerCase().includes(term)),
      )
    }

    setFilteredNpcs(filtered)
  }, [searchTerm, activeCategory])

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
        <Input
          type="search"
          placeholder="Pesquisar tipos de NPCs..."
          className="pl-8"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Tabs defaultValue="all" onValueChange={(value) => setActiveCategory(value === "all" ? null : value)}>
        <ScrollArea className="h-12 whitespace-nowrap">
          <TabsList className="inline-flex h-10 items-center justify-center rounded-md bg-slate-800 p-1">
            <TabsTrigger value="all" className="rounded-sm px-3 py-1.5 text-sm font-medium">
              Todos
            </TabsTrigger>
            {NPC_CATEGORIES.map((category) => (
              <TabsTrigger key={category.id} value={category.id} className="rounded-sm px-3 py-1.5 text-sm font-medium">
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </ScrollArea>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredNpcs.length > 0 ? (
            filteredNpcs.map((npc) => (
              <Card
                key={npc.id}
                className={`cursor-pointer hover:border-blue-500 transition-colors ${
                  selectedNpcId === npc.id ? "border-blue-500 bg-blue-950/20" : ""
                }`}
                onClick={() => onSelectNpc(npc)}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-700 rounded-md flex items-center justify-center overflow-hidden">
                    <img
                      src={`https://static.divine-pride.net/images/npcsprites/${npc.sprite}.gif`}
                      alt={npc.name}
                      className="max-w-full max-h-full"
                      onError={(e) => {
                        // Fallback para imagem padrão se a URL estiver quebrada
                        ;(e.target as HTMLImageElement).src = "/placeholder.svg?key=pbld8"
                      }}
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-sm">{npc.name}</h3>
                    <p className="text-xs text-gray-400 truncate">{npc.description}</p>
                    <div className="mt-1">
                      {NPC_CATEGORIES.find((cat) => cat.id === npc.category) && (
                        <Badge variant="outline" className="text-xs">
                          {NPC_CATEGORIES.find((cat) => cat.id === npc.category)?.name}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full flex justify-center items-center h-32 bg-slate-800/50 rounded-lg">
              <p className="text-gray-400">Nenhum NPC encontrado.</p>
            </div>
          )}
        </div>
      </Tabs>
    </div>
  )
}
