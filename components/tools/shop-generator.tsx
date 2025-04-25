"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Trash, Copy, FileDown } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"

type ShopItem = {
  id: string
  price: number
  name: string
}

export function ShopGenerator() {
  const { toast } = useToast()
  const [shopName, setShopName] = useState("Loja de Itens")
  const [npcName, setNpcName] = useState("Vendedor")
  const [npcLocation, setNpcLocation] = useState("prontera,155,180,4")
  const [npcSprite, setNpcSprite] = useState("4_M_MERCHANT")
  const [isCashShop, setIsCashShop] = useState(false)
  const [items, setItems] = useState<ShopItem[]>([
    { id: "501", price: -1, name: "Red Potion" },
    { id: "502", price: -1, name: "Orange Potion" },
  ])
  const [generatedScript, setGeneratedScript] = useState("")
  const [useSimpleFormat, setUseSimpleFormat] = useState(true)

  const addItem = () => {
    setItems([...items, { id: "", price: -1, name: "" }])
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: keyof ShopItem, value: any) => {
    setItems(items.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const generateScript = () => {
    if (!npcName || !shopName) {
      toast({
        title: "Erro",
        description: "Nome do NPC e nome da loja são obrigatórios",
        variant: "destructive",
      })
      return
    }

    if (items.some((item) => !item.id)) {
      toast({
        title: "Erro",
        description: "Todos os itens devem ter um ID válido",
        variant: "destructive",
      })
      return
    }

    let script = ""

    if (useSimpleFormat) {
      // Formato simples como solicitado
      script += `${npcLocation}\t${isCashShop ? "cashshop" : "shop"}\t${npcName}#${npcSprite.split("_").pop() || "npc"}\t${npcSprite.split("_")[0] || "4"},`

      // Adiciona os itens
      items.forEach((item, index) => {
        script += `${item.id}:${item.price}`
        if (index < items.length - 1) {
          script += ","
        }
      })
    } else {
      // Formato detalhado
      if (isCashShop) {
        script += `// ${shopName} - Cash Shop\n`
        script += `${npcLocation},{\n`
        script += `\tname: "${npcName}";\n`
        script += `\tsprite: ${npcSprite};\n`
        script += `\tonTouch: ""\n`
        script += `\t{\n`
        script += `\t\tmes "[${npcName}]";\n`
        script += `\t\tmes "Bem-vindo à ${shopName}!";\n`
        script += `\t\tmes "Como posso ajudá-lo hoje?";\n`
        script += `\t\tnext;\n`
        script += `\t\tif (select("Ver itens à venda:Cancelar") == 1) {\n`
        script += `\t\t\tcashshop\n`

        items.forEach((item) => {
          script += `\t\t\t${item.id},${item.price},${item.name ? `// ${item.name}` : ""}\n`
        })

        script += `\t\t\tend;\n`
        script += `\t\t}\n`
        script += `\t\tclose;\n`
        script += `\t}\n`
        script += `}\n`
      } else {
        script += `// ${shopName}\n`
        script += `${npcLocation},{\n`
        script += `\tname: "${npcName}";\n`
        script += `\tsprite: ${npcSprite};\n`
        script += `\tonTouch: ""\n`
        script += `\t{\n`
        script += `\t\tmes "[${npcName}]";\n`
        script += `\t\tmes "Bem-vindo à ${shopName}!";\n`
        script += `\t\tmes "Como posso ajudá-lo hoje?";\n`
        script += `\t\tnext;\n`
        script += `\t\tif (select("Ver itens à venda:Cancelar") == 1) {\n`
        script += `\t\t\tshop ${shopName}\n`

        items.forEach((item) => {
          script += `\t\t\t${item.id},${item.price},${item.name ? `// ${item.name}` : ""}\n`
        })

        script += `\t\t\tend;\n`
        script += `\t\t}\n`
        script += `\t\tclose;\n`
        script += `\t}\n`
        script += `}\n`
      }
    }

    setGeneratedScript(script)

    toast({
      title: "Script gerado com sucesso!",
      description: "Você pode copiar ou baixar o script agora.",
    })
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedScript)
    toast({
      title: "Copiado!",
      description: "Script copiado para a área de transferência.",
    })
  }

  const downloadScript = () => {
    const element = document.createElement("a")
    const file = new Blob([generatedScript], { type: "text/plain" })
    element.href = URL.createObjectURL(file)
    element.download = `${shopName.replace(/\s+/g, "_")}_script.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <Tabs defaultValue="config">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="config">Configuração</TabsTrigger>
        <TabsTrigger value="items">Itens</TabsTrigger>
      </TabsList>

      <TabsContent value="config" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="shop-name">Nome da Loja</Label>
            <Input
              id="shop-name"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="Ex: Loja de Poções"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="npc-name">Nome do NPC</Label>
            <Input
              id="npc-name"
              value={npcName}
              onChange={(e) => setNpcName(e.target.value)}
              placeholder="Ex: Vendedor"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="npc-location">Localização do NPC</Label>
            <Input
              id="npc-location"
              value={npcLocation}
              onChange={(e) => setNpcLocation(e.target.value)}
              placeholder="Ex: prontera,155,180,4"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="npc-sprite">Sprite do NPC</Label>
            <Input
              id="npc-sprite"
              value={npcSprite}
              onChange={(e) => setNpcSprite(e.target.value)}
              placeholder="Ex: 4_M_MERCHANT"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch id="cash-shop" checked={isCashShop} onCheckedChange={setIsCashShop} />
            <Label htmlFor="cash-shop">Cash Shop</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch id="simple-format" checked={useSimpleFormat} onCheckedChange={setUseSimpleFormat} />
            <Label htmlFor="simple-format">Usar formato simples</Label>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="items" className="space-y-4">
        <div className="space-y-4">
          {items.map((item, index) => (
            <Card key={index} className="bg-slate-800 border-slate-700">
              <CardContent className="pt-6">
                <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-4 items-center">
                  <div className="space-y-2">
                    <Label>ID do Item</Label>
                    <Input
                      value={item.id}
                      onChange={(e) => updateItem(index, "id", e.target.value)}
                      placeholder="Ex: 501"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Preço (-1 para padrão)</Label>
                    <Input
                      type="number"
                      value={item.price}
                      onChange={(e) => updateItem(index, "price", Number.parseInt(e.target.value))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Nome (opcional)</Label>
                    <Input
                      value={item.name}
                      onChange={(e) => updateItem(index, "name", e.target.value)}
                      placeholder="Ex: Red Potion"
                    />
                  </div>

                  <Button variant="destructive" size="icon" onClick={() => removeItem(index)} className="mt-8">
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          <Button variant="outline" onClick={addItem}>
            <Plus className="h-4 w-4 mr-1" /> Adicionar Item
          </Button>
        </div>
      </TabsContent>

      <div className="flex flex-col gap-4 mt-8">
        <Button onClick={generateScript} className="w-full">
          Gerar Script
        </Button>

        {generatedScript && (
          <div className="space-y-4">
            <Textarea value={generatedScript} readOnly rows={10} className="font-mono text-sm" />

            <div className="flex gap-2">
              <Button variant="outline" onClick={copyToClipboard} className="flex-1">
                <Copy className="h-4 w-4 mr-2" /> Copiar
              </Button>
              <Button variant="outline" onClick={downloadScript} className="flex-1">
                <FileDown className="h-4 w-4 mr-2" /> Baixar
              </Button>
            </div>
          </div>
        )}
      </div>
    </Tabs>
  )
}
