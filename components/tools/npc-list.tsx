"use client"

import type React from "react"
import { useState, useEffect, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, Copy, ChevronLeft, ChevronRight } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { fetchAllSprites, type NpcSpriteInfo } from "@/lib/divine-pride-api"

const ITEMS_PER_PAGE = 20

export function NpcList() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [allNpcs, setAllNpcs] = useState<NpcSpriteInfo[]>([])
  const [filteredNpcs, setFilteredNpcs] = useState<NpcSpriteInfo[]>([])
  const [selectedNpc, setSelectedNpc] = useState<NpcSpriteInfo | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const apiKey = "7fb37c47225d90d26b26409ddfcc234c"

  useEffect(() => {
    const loadNpcs = async () => {
      setLoading(true)
      try {
        const npcs = await fetchAllSprites(apiKey)
        setAllNpcs(npcs)
        setTotalPages(Math.ceil(npcs.length / ITEMS_PER_PAGE))
      } catch (error) {
        console.error("Error fetching NPCs:", error)
        toast({
          title: "Erro ao carregar NPCs",
          description: "Não foi possível carregar a lista de NPCs da API Divine Pride.",
          variant: "destructive",
        })
        setAllNpcs([])
        setTotalPages(1)
      } finally {
        setLoading(false)
      }
    }

    loadNpcs()
  }, [toast, apiKey])

  useEffect(() => {
    if (searchTerm) {
      const filtered = allNpcs.filter(
        (npc) => npc.id.toString().includes(searchTerm) || npc.name.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredNpcs(filtered)
      setTotalPages(Math.ceil(filtered.length / ITEMS_PER_PAGE))
    } else {
      setFilteredNpcs(allNpcs)
      setTotalPages(Math.ceil(allNpcs.length / ITEMS_PER_PAGE))
    }
    setCurrentPage(1)
  }, [searchTerm, allNpcs])

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }

  const handleNpcSelect = (npc: NpcSpriteInfo) => {
    setSelectedNpc(npc)
  }

  const copyNpcId = useCallback(
    (id: string) => {
      navigator.clipboard.writeText(id.toString())
      toast({
        title: "ID copiado",
        description: `ID ${id} copiado para a área de transferência`,
      })
    },
    [toast],
  )

  const getNpcImageUrl = (id: string) => {
    return `https://static.divine-pride.net/images/npcsprites/${id}.gif`
  }

  const paginatedNpcs = filteredNpcs.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4" />
        <Input
          type="search"
          placeholder="Pesquisar por ID ou nome do NPC..."
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>
      <Card>
        <CardContent className="p-2">
          <ScrollArea className="h-[400px] w-full rounded-md">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
              {loading ? (
                <div>Carregando...</div>
              ) : (
                paginatedNpcs.map((npc) => (
                  <div
                    key={npc.id}
                    className={`flex flex-col items-center justify-center p-2 rounded-md cursor-pointer hover:bg-secondary ${
                      selectedNpc?.id === npc.id ? "bg-secondary" : ""
                    }`}
                    onClick={() => handleNpcSelect(npc)}
                  >
                    <img
                      src={getNpcImageUrl(npc.id.toString()) || "/placeholder.svg"}
                      alt={npc.name}
                      className="w-16 h-16 object-contain"
                      loading="lazy"
                    />
                    <p className="text-sm text-center">{npc.name}</p>
                    <Button
                      variant="outline"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={(e) => {
                        e.stopPropagation()
                        copyNpcId(npc.id.toString())
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
      <div className="flex items-center justify-between">
        <Button onClick={prevPage} disabled={currentPage === 1}>
          <ChevronLeft className="w-4 h-4 mr-2" />
          Anterior
        </Button>
        <span>
          Página {currentPage} de {totalPages}
        </span>
        <Button onClick={nextPage} disabled={currentPage === totalPages}>
          Próxima
          <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
      {selectedNpc && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-4 rounded-md">
            <h2 className="text-lg font-semibold mb-2">{selectedNpc.name}</h2>
            <img
              src={getNpcImageUrl(selectedNpc.id.toString()) || "/placeholder.svg"}
              alt={selectedNpc.name}
              className="w-32 h-32 object-contain mx-auto"
            />
            <p className="text-center">ID: {selectedNpc.id}</p>
            <Button className="mt-4 w-full" onClick={() => setSelectedNpc(null)}>
              Fechar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
