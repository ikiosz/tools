"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Trash, Copy, FileDown } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ScrollArea } from "@/components/ui/scroll-area"

// Simple types for our data structure
type RequiredItem = {
  index: number
  name: string
  amount: number
}

type BarterItem = {
  index: number
  name: string
  zeny: number
  requiredItems: RequiredItem[]
}

export function BarterShopGenerator() {
  // Basic state
  const { toast } = useToast()
  const [shopName, setShopName] = useState("topoinicial")
  const [items, setItems] = useState<BarterItem[]>([
    {
      index: 0,
      name: "C_Gigant_Helm",
      zeny: 20000000,
      requiredItems: [
        { index: 0, name: "Large_Jellopy", amount: 300 },
        { index: 1, name: "Raccoon_Leaf", amount: 300 },
      ],
    },
  ])
  const [output, setOutput] = useState("")
  const [showOutput, setShowOutput] = useState(false)

  // Add a new item
  const addItem = () => {
    try {
      const newIndex = items.length > 0 ? Math.max(...items.map((item) => item.index)) + 1 : 0
      setItems((prevItems) => [
        ...prevItems,
        {
          index: newIndex,
          name: "",
          zeny: 0,
          requiredItems: [{ index: 0, name: "", amount: 1 }],
        },
      ])
    } catch (error) {
      console.error("Error adding item:", error)
    }
  }

  // Remove an item
  const removeItem = (index: number) => {
    try {
      setItems((prevItems) => prevItems.filter((_, i) => i !== index))
    } catch (error) {
      console.error("Error removing item:", error)
    }
  }

  // Update an item property
  const updateItem = (index: number, field: keyof BarterItem, value: any) => {
    try {
      setItems((prevItems) => {
        const newItems = [...prevItems]
        newItems[index] = { ...newItems[index], [field]: value }
        return newItems
      })
    } catch (error) {
      console.error("Error updating item:", error)
    }
  }

  // Add a required item to an item
  const addRequiredItem = (itemIndex: number) => {
    try {
      setItems((prevItems) => {
        // Sem mutar o estado anterior (com StrictMode o push duplicava a linha)
        const newItems = [...prevItems]
        const item = newItems[itemIndex]
        const newReqIndex =
          item.requiredItems.length > 0 ? Math.max(...item.requiredItems.map((req) => req.index)) + 1 : 0

        newItems[itemIndex] = {
          ...item,
          requiredItems: [...item.requiredItems, { index: newReqIndex, name: "", amount: 1 }],
        }

        return newItems
      })
    } catch (error) {
      console.error("Error adding required item:", error)
    }
  }

  // Remove a required item from an item
  const removeRequiredItem = (itemIndex: number, reqIndex: number) => {
    try {
      setItems((prevItems) => {
        const newItems = [...prevItems]
        const item = newItems[itemIndex]
        item.requiredItems = item.requiredItems.filter((_, i) => i !== reqIndex)

        // Reindex
        item.requiredItems = item.requiredItems.map((req, i) => ({
          ...req,
          index: i,
        }))

        return newItems
      })
    } catch (error) {
      console.error("Error removing required item:", error)
    }
  }

  // Update a required item property
  const updateRequiredItem = (itemIndex: number, reqIndex: number, field: keyof RequiredItem, value: any) => {
    try {
      setItems((prevItems) => {
        const newItems = [...prevItems]
        const item = newItems[itemIndex]
        newItems[itemIndex] = {
          ...item,
          requiredItems: item.requiredItems.map((req, i) => (i === reqIndex ? { ...req, [field]: value } : req)),
        }

        return newItems
      })
    } catch (error) {
      console.error("Error updating required item:", error)
    }
  }

  // Generate YML
  const generateYml = () => {
    try {
      // Validation
      if (!shopName.trim()) {
        toast({
          title: "Erro",
          description: "Nome da loja é obrigatório",
          variant: "destructive",
        })
        return
      }

      if (items.some((item) => !item.name.trim())) {
        toast({
          title: "Erro",
          description: "Todos os itens devem ter um nome válido",
          variant: "destructive",
        })
        return
      }

      if (items.some((item) => item.requiredItems.some((req) => !req.name.trim()))) {
        toast({
          title: "Erro",
          description: "Todos os itens necessários devem ter um nome válido",
          variant: "destructive",
        })
        return
      }

      // Generate YML
      let yml = `Header:\n`
      yml += `  Type: BARTER_DB\n`
      yml += `  Version: 1\n\n`
      yml += `Body:\n`
      yml += `  - Name: ${shopName}\n`
      yml += `    Items:\n`

      items.forEach((item) => {
        yml += `      - Index: ${item.index}\n`
        yml += `        Item: ${item.name}\n`
        yml += `        Zeny: ${item.zeny}\n`
        yml += `        RequiredItems:\n`

        item.requiredItems.forEach((req) => {
          yml += `          - Index: ${req.index}\n`
          yml += `            Item: ${req.name}\n`
          yml += `            Amount: ${req.amount}\n`
        })
      })

      setOutput(yml)
      setShowOutput(true)

      toast({
        title: "Sucesso",
        description: "YML gerado com sucesso!",
      })
    } catch (error) {
      console.error("Error generating YML:", error)
      toast({
        title: "Erro",
        description: `Erro ao gerar YML: ${error instanceof Error ? error.message : String(error)}`,
        variant: "destructive",
      })
    }
  }

  // Copy to clipboard
  const copyToClipboard = () => {
    try {
      navigator.clipboard.writeText(output)
      toast({
        title: "Copiado",
        description: "YML copiado para a área de transferência",
      })
    } catch (error) {
      console.error("Error copying to clipboard:", error)
      toast({
        title: "Erro",
        description: "Não foi possível copiar para a área de transferência",
        variant: "destructive",
      })
    }
  }

  // Download YML file
  const downloadYml = () => {
    try {
      const element = document.createElement("a")
      const file = new Blob([output], { type: "text/plain" })
      element.href = URL.createObjectURL(file)
      element.download = `${shopName.replace(/\s+/g, "_")}.yml`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    } catch (error) {
      console.error("Error downloading YML:", error)
      toast({
        title: "Erro",
        description: "Não foi possível baixar o arquivo",
        variant: "destructive",
      })
    }
  }

  // Close output
  const closeOutput = () => {
    setShowOutput(false)
  }

  return (
    <div className="w-full">
      {!showOutput ? (
        // Form view
        <ScrollArea className="h-[calc(100vh-200px)] pr-4">
          <div className="space-y-4 pb-4">
            {/* Shop name */}
            <div>
              <Label htmlFor="shop-name">Nome da Barter Shop</Label>
              <Input
                id="shop-name"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="Ex: topoinicial"
              />
            </div>

            {/* Items */}
            <div>
              <Label>Itens</Label>
              <div className="space-y-4 mt-2">
                {items.map((item, itemIndex) => (
                  <Card key={itemIndex} className="theme-card border">
                    <CardContent className="p-4">
                      {/* Item details */}
                      <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-2 items-end">
                        <div>
                          <Label className="text-xs">Index</Label>
                          <Input
                            type="number"
                            value={item.index}
                            onChange={(e) => updateItem(itemIndex, "index", Number.parseInt(e.target.value) || 0)}
                            className="w-16 h-8"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Nome do Item</Label>
                          <Input
                            value={item.name}
                            onChange={(e) => updateItem(itemIndex, "name", e.target.value)}
                            className="h-8"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Zeny</Label>
                          <Input
                            type="number"
                            value={item.zeny}
                            onChange={(e) => updateItem(itemIndex, "zeny", Number.parseInt(e.target.value) || 0)}
                            className="h-8"
                          />
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => removeItem(itemIndex)}
                          disabled={items.length <= 1}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Required items */}
                      <div className="mt-3">
                        <Label className="text-xs">Itens Necessários</Label>
                        <div className="space-y-2 mt-1">
                          {item.requiredItems.map((req, reqIndex) => (
                            <div key={reqIndex} className="grid grid-cols-[auto_1fr_auto_auto] gap-2 items-center">
                              <Input
                                type="number"
                                value={req.index}
                                onChange={(e) =>
                                  updateRequiredItem(itemIndex, reqIndex, "index", Number.parseInt(e.target.value) || 0)
                                }
                                className="w-16 h-8"
                              />
                              <Input
                                value={req.name}
                                onChange={(e) => updateRequiredItem(itemIndex, reqIndex, "name", e.target.value)}
                                placeholder="Nome do Item"
                                className="h-8"
                              />
                              <Input
                                type="number"
                                value={req.amount}
                                onChange={(e) =>
                                  updateRequiredItem(
                                    itemIndex,
                                    reqIndex,
                                    "amount",
                                    Number.parseInt(e.target.value) || 1,
                                  )
                                }
                                className="w-20 h-8"
                              />
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => removeRequiredItem(itemIndex, reqIndex)}
                                disabled={item.requiredItems.length <= 1}
                              >
                                <Trash className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => addRequiredItem(itemIndex)}
                            className="mt-1"
                          >
                            <Plus className="h-3 w-3 mr-1" /> Adicionar Item Necessário
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                <Button variant="outline" onClick={addItem}>
                  <Plus className="h-4 w-4 mr-1" /> Adicionar Item
                </Button>
              </div>
            </div>

            {/* Generate button */}
            <Button onClick={generateYml} className="w-full bg-green-600 hover:bg-green-700" type="button">
              Gerar YML
            </Button>
          </div>
        </ScrollArea>
      ) : (
        // Output view
        <ScrollArea className="h-[calc(100vh-200px)] pr-4">
          <div className="space-y-4 pb-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">YML Gerado</h3>
              <Button variant="outline" size="sm" onClick={closeOutput}>
                Voltar
              </Button>
            </div>

            <div className="border rounded-md p-4 theme-card overflow-auto max-h-[400px]">
              <pre className="text-sm font-mono whitespace-pre-wrap">{output}</pre>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={copyToClipboard} className="flex-1">
                <Copy className="h-4 w-4 mr-2" /> Copiar
              </Button>
              <Button variant="outline" onClick={downloadYml} className="flex-1">
                <FileDown className="h-4 w-4 mr-2" /> Baixar
              </Button>
            </div>
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
