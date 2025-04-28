"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Trash2,
  Plus,
  Download,
  Copy,
  Save,
  HelpCircle,
  FileText,
  Info,
  Upload,
  ChevronRight,
  Search,
  X,
  Settings,
  List,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

type CashShopItem = {
  id: string
  name: string
  price: number
}

type CashShopTab = {
  id: string
  name: string
  items: CashShopItem[]
}

const AVAILABLE_TABS = ["New", "Hot", "Limited", "Rental", "Permanent", "Scrolls", "Consumables", "Other", "Sale"]

// Exemplos para ajudar os usuários
const EXAMPLE_ITEMS = {
  Consumables: [
    { name: "Yggdrasil_Berry", price: 500 },
    { name: "Blessing_10_Scroll", price: 300 },
    { name: "Kafra_Card", price: 250 },
  ],
  Permanent: [
    { name: "Costume_Drooping_Cat", price: 1500 },
    { name: "Wings_Of_Victory", price: 2000 },
    { name: "Magical_Booster", price: 1800 },
  ],
  Limited: [
    { name: "Ghostring_Card", price: 5000 },
    { name: "Glorious_Weapon_Box", price: 3000 },
    { name: "MVP_Summoning_Scroll", price: 4500 },
  ],
}

export function CashShopGenerator() {
  const [tabs, setTabs] = useState<CashShopTab[]>([])
  const [currentTab, setCurrentTab] = useState<string>("")
  const [newItemName, setNewItemName] = useState("")
  const [newItemPrice, setNewItemPrice] = useState<number>(0)
  const [generatedYaml, setGeneratedYaml] = useState("")
  const [activeTab, setActiveTab] = useState("editor")
  const [searchTerm, setSearchTerm] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedTabId, setSelectedTabId] = useState<string | null>(null)

  // Adicionar uma nova aba
  const addTab = (tabName: string) => {
    if (!tabName) return

    // Verificar se a aba já existe
    if (tabs.some((tab) => tab.name === tabName)) {
      toast({
        title: "Erro",
        description: `A aba "${tabName}" já existe.`,
        variant: "destructive",
      })
      return
    }

    const newTabId = Date.now().toString()
    setTabs([...tabs, { id: newTabId, name: tabName, items: [] }])
    setCurrentTab(tabName)
    setSelectedTabId(newTabId)
  }

  // Remover uma aba
  const removeTab = (tabId: string) => {
    setTabs(tabs.filter((tab) => tab.id !== tabId))
    if (tabs.length > 0 && tabs.find((tab) => tab.id === tabId)?.name === currentTab) {
      if (tabs.length > 1) {
        const remainingTabs = tabs.filter((tab) => tab.id !== tabId)
        setCurrentTab(remainingTabs[0]?.name || "")
        setSelectedTabId(remainingTabs[0]?.id || null)
      } else {
        setCurrentTab("")
        setSelectedTabId(null)
      }
    }
  }

  // Adicionar um novo item à aba atual
  const addItem = () => {
    if (!newItemName || newItemPrice <= 0 || !currentTab) {
      toast({
        title: "Erro",
        description: "Preencha o nome e o preço do item e selecione uma aba.",
        variant: "destructive",
      })
      return
    }

    const updatedTabs = tabs.map((tab) => {
      if (tab.name === currentTab) {
        return {
          ...tab,
          items: [...tab.items, { id: Date.now().toString(), name: newItemName, price: newItemPrice }],
        }
      }
      return tab
    })

    setTabs(updatedTabs)
    setNewItemName("")
    setNewItemPrice(0)
  }

  // Remover um item
  const removeItem = (tabName: string, itemId: string) => {
    const updatedTabs = tabs.map((tab) => {
      if (tab.name === tabName) {
        return {
          ...tab,
          items: tab.items.filter((item) => item.id !== itemId),
        }
      }
      return tab
    })

    setTabs(updatedTabs)
  }

  // Adicionar exemplos de itens
  const addExampleItems = (tabName: string) => {
    if (!tabName || !EXAMPLE_ITEMS[tabName as keyof typeof EXAMPLE_ITEMS]) {
      toast({
        title: "Exemplos não disponíveis",
        description: "Não há exemplos disponíveis para esta aba.",
        variant: "destructive",
      })
      return
    }

    const examples = EXAMPLE_ITEMS[tabName as keyof typeof EXAMPLE_ITEMS]

    const updatedTabs = tabs.map((tab) => {
      if (tab.name === tabName) {
        return {
          ...tab,
          items: [
            ...tab.items,
            ...examples.map((example) => ({
              id: Date.now().toString() + Math.random(),
              name: example.name,
              price: example.price,
            })),
          ],
        }
      }
      return tab
    })

    setTabs(updatedTabs)

    toast({
      title: "Exemplos adicionados",
      description: `${examples.length} itens de exemplo foram adicionados à aba ${tabName}.`,
    })
  }

  // Filtrar itens com base no termo de pesquisa
  const getFilteredItems = (items: CashShopItem[]) => {
    if (!searchTerm.trim()) return items

    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.price.toString().includes(searchTerm),
    )
  }

  // Gerar o YAML
  const generateYaml = () => {
    if (tabs.length === 0) {
      toast({
        title: "Erro",
        description: "Adicione pelo menos uma aba com itens.",
        variant: "destructive",
      })
      return
    }

    let yaml = `###########################################################################
# Item Cash Database
###########################################################################
#
# Item Cash Settings
#
###########################################################################
# - Tab                     Cash shop tab. Available tabs are New, Hot, Limited, Rental, Permanent, Scrolls, Consumables, Other, Sale.
#   Items:                  List of possible items.
#     - Item                Item name.
#       Price               Item cost in cash points (#CASHPOINTS).
###########################################################################

Header:
  Type: ITEM_CASH_DB
  Version: 1

Body:
`

    tabs.forEach((tab) => {
      if (tab.items.length > 0) {
        yaml += `  - Tab: ${tab.name}\n`
        yaml += `    Items:\n`
        tab.items.forEach((item) => {
          yaml += `     - Item: ${item.name}\n`
          yaml += `       Price: ${item.price}\n`
        })
      }
    })

    setGeneratedYaml(yaml)
    setActiveTab("preview")

    toast({
      title: "Sucesso",
      description: "YAML gerado com sucesso!",
    })
  }

  // Copiar o YAML para a área de transferência
  const copyYaml = () => {
    navigator.clipboard.writeText(generatedYaml)
    toast({
      title: "Copiado!",
      description: "O código YAML foi copiado para a área de transferência.",
    })
  }

  // Baixar o YAML como arquivo
  const downloadYaml = () => {
    const blob = new Blob([generatedYaml], { type: "text/yaml" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "item_cash_db.yml"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Importar arquivo YAML
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        parseYamlContent(content)
      } catch (error) {
        toast({
          title: "Erro ao importar arquivo",
          description: "O arquivo não está no formato correto.",
          variant: "destructive",
        })
      }
    }
    reader.readAsText(file)

    // Limpar o input para permitir selecionar o mesmo arquivo novamente
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  // Analisar o conteúdo YAML importado
  const parseYamlContent = (content: string) => {
    try {
      // Verificar se o arquivo contém a estrutura esperada
      if (!content.includes("Type: ITEM_CASH_DB") || !content.includes("Body:")) {
        throw new Error("Formato inválido")
      }

      // Extrair as abas e itens
      const newTabs: CashShopTab[] = []

      // Encontrar a seção Body
      const bodyMatch = content.match(/Body:\s*([\s\S]*?)(?:$)/i)
      if (!bodyMatch || !bodyMatch[1]) throw new Error("Seção Body não encontrada")

      const bodyContent = bodyMatch[1]

      // Extrair cada aba
      const tabMatches = bodyContent.matchAll(/- Tab: ([^\n]+)\s+Items:\s*([\s\S]*?)(?=\s+- Tab:|$)/g)

      for (const match of tabMatches) {
        const tabName = match[1].trim()
        const itemsContent = match[2]

        const tabId = Date.now().toString() + Math.random()
        const items: CashShopItem[] = []

        // Extrair itens de cada aba
        const itemMatches = itemsContent.matchAll(/- Item: ([^\n]+)\s+Price: ([^\n]+)/g)
        for (const itemMatch of itemMatches) {
          const itemName = itemMatch[1].trim()
          const itemPrice = Number.parseInt(itemMatch[2].trim())

          if (itemName && !isNaN(itemPrice)) {
            items.push({
              id: Date.now().toString() + Math.random(),
              name: itemName,
              price: itemPrice,
            })
          }
        }

        if (items.length > 0) {
          newTabs.push({
            id: tabId,
            name: tabName,
            items: items,
          })
        }
      }

      if (newTabs.length === 0) {
        throw new Error("Nenhuma aba válida encontrada")
      }

      setTabs(newTabs)
      setCurrentTab(newTabs[0].name)
      setSelectedTabId(newTabs[0].id)

      toast({
        title: "Arquivo importado com sucesso",
        description: `${newTabs.length} abas e ${newTabs.reduce((acc, tab) => acc + tab.items.length, 0)} itens importados.`,
      })
    } catch (error) {
      toast({
        title: "Erro ao processar arquivo",
        description: "O arquivo YAML não está no formato correto de Cash Shop.",
        variant: "destructive",
      })
    }
  }

  // Trigger para o input de arquivo
  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  // Limpar a pesquisa
  const clearSearch = () => {
    setSearchTerm("")
  }

  // Calcular o total de itens
  const totalItems = tabs.reduce((acc, tab) => acc + tab.items.length, 0)

  // Obter a aba selecionada
  const selectedTab = tabs.find((tab) => tab.id === selectedTabId)

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <h2 className="text-2xl font-bold">Gerador de Cash Shop</h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={triggerFileInput}>
            <Upload className="h-4 w-4 mr-2" /> Importar YAML
          </Button>
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".yml,.yaml" className="hidden" />
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <HelpCircle className="h-4 w-4 mr-2" /> Ajuda
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[80vh]">
              <ScrollArea className="h-[calc(80vh-120px)]">
                <DialogHeader>
                  <DialogTitle>Como usar o Gerador de Cash Shop</DialogTitle>
                  <DialogDescription>
                    Esta ferramenta permite criar arquivos YAML para configurar a Cash Shop do seu servidor rAthena.
                  </DialogDescription>
                </DialogHeader>

                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="intro">
                    <AccordionTrigger>O que é o Cash Shop?</AccordionTrigger>
                    <AccordionContent>
                      <p className="mb-2">
                        O Cash Shop é uma loja especial no Ragnarok Online onde os jogadores podem comprar itens usando
                        pontos de cash (moeda premium).
                      </p>
                      <p className="mb-2">
                        No rAthena, o Cash Shop é configurado através de um arquivo YAML que define as abas da loja e os
                        itens disponíveis em cada aba.
                      </p>
                      <p>Esta ferramenta facilita a criação desse arquivo sem precisar escrever o YAML manualmente.</p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="step1">
                    <AccordionTrigger>Passo 1: Criar abas</AccordionTrigger>
                    <AccordionContent>
                      <p className="mb-2">Primeiro, você precisa criar as abas que aparecerão na Cash Shop:</p>
                      <ol className="list-decimal pl-5 space-y-2 mb-2">
                        <li>Na seção "Adicionar Nova Aba", selecione um tipo de aba no menu suspenso</li>
                        <li>A aba será adicionada automaticamente e selecionada</li>
                        <li>Você pode adicionar várias abas conforme necessário</li>
                      </ol>
                      <p className="text-sm text-muted-foreground">
                        Dica: As abas mais comuns são "New" para itens novos, "Hot" para itens populares e "Limited"
                        para itens por tempo limitado.
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="step2">
                    <AccordionTrigger>Passo 2: Adicionar itens</AccordionTrigger>
                    <AccordionContent>
                      <p className="mb-2">Depois de criar uma aba, você pode adicionar itens a ela:</p>
                      <ol className="list-decimal pl-5 space-y-2 mb-2">
                        <li>Certifique-se de que a aba desejada está selecionada em "Selecionar Aba Existente"</li>
                        <li>Digite o nome do item (AegisName) no campo "Nome do Item"</li>
                        <li>Digite o preço em cash points no campo "Preço"</li>
                        <li>Clique no botão "Adicionar Item"</li>
                      </ol>
                      <p className="text-sm text-muted-foreground mb-2">
                        Importante: Use o AegisName do item, que é o nome interno usado pelo servidor (ex: "Red_Potion"
                        em vez de "Poção Vermelha").
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Você pode encontrar o AegisName dos itens no arquivo item_db.yml ou na database do Divine Pride.
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="step3">
                    <AccordionTrigger>Passo 3: Gerar e salvar o YAML</AccordionTrigger>
                    <AccordionContent>
                      <p className="mb-2">Quando terminar de adicionar todos os itens:</p>
                      <ol className="list-decimal pl-5 space-y-2 mb-2">
                        <li>Clique no botão "Gerar YAML" na parte inferior da página</li>
                        <li>Você será levado à aba "Visualizar YAML" onde poderá ver o código gerado</li>
                        <li>Use o botão "Copiar" para copiar o código para a área de transferência</li>
                        <li>Ou use o botão "Baixar" para salvar o arquivo item_cash_db.yml</li>
                      </ol>
                      <p className="text-sm text-muted-foreground">
                        Coloque o arquivo gerado na pasta /db/pre-re/item/ (para servidores pre-renewal) ou /db/re/item/
                        (para servidores renewal) do seu servidor rAthena.
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="import">
                    <AccordionTrigger>Como importar um arquivo existente</AccordionTrigger>
                    <AccordionContent>
                      <p className="mb-2">Para importar um arquivo YAML existente:</p>
                      <ol className="list-decimal pl-5 space-y-2 mb-2">
                        <li>Clique no botão "Importar YAML" no topo da página</li>
                        <li>Selecione o arquivo item_cash_db.yml do seu servidor</li>
                        <li>O sistema irá carregar todas as abas e itens automaticamente</li>
                        <li>Você poderá então editar, adicionar ou remover itens conforme necessário</li>
                      </ol>
                      <p className="text-sm text-muted-foreground">
                        Nota: O arquivo deve estar no formato correto do rAthena para ser importado com sucesso.
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="format">
                    <AccordionTrigger>Formato do AegisName</AccordionTrigger>
                    <AccordionContent>
                      <p className="mb-2">O AegisName segue algumas regras específicas:</p>
                      <ul className="list-disc pl-5 space-y-2 mb-2">
                        <li>Não contém espaços (usa underscores _ para separar palavras)</li>
                        <li>Geralmente começa com letra maiúscula</li>
                        <li>Pode conter números</li>
                        <li>Exemplos: Red_Potion, Yggdrasil_Berry, Costume_Drooping_Cat</li>
                      </ul>
                      <p className="text-sm text-muted-foreground">
                        Se você não tiver certeza do AegisName correto, consulte o arquivo item_db.yml do seu servidor
                        ou use a API do Divine Pride.
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="examples">
                    <AccordionTrigger>Exemplos de itens populares</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-1">Consumíveis</h4>
                          <ul className="list-disc pl-5">
                            <li>Yggdrasil_Berry - Recupera 100% de HP/SP</li>
                            <li>Blessing_10_Scroll - Concede a bênção por 10 minutos</li>
                            <li>Kafra_Card - Permite acesso ao armazém em qualquer lugar</li>
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-medium mb-1">Cosméticos</h4>
                          <ul className="list-disc pl-5">
                            <li>Costume_Drooping_Cat - Chapéu de gato</li>
                            <li>Wings_Of_Victory - Asas decorativas</li>
                            <li>Magical_Booster - Efeito visual de aura</li>
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-medium mb-1">Itens Raros</h4>
                          <ul className="list-disc pl-5">
                            <li>Ghostring_Card - Card do Ghostring</li>
                            <li>Glorious_Weapon_Box - Caixa de arma gloriosa</li>
                            <li>MVP_Summoning_Scroll - Pergaminho para invocar MVP</li>
                          </ul>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="tips">
                    <AccordionTrigger>Dicas e melhores práticas</AccordionTrigger>
                    <AccordionContent>
                      <ul className="list-disc pl-5 space-y-2">
                        <li>Organize os itens em abas lógicas para facilitar a navegação dos jogadores</li>
                        <li>Mantenha os preços equilibrados de acordo com a raridade e utilidade dos itens</li>
                        <li>Atualize regularmente a Cash Shop com novos itens para manter o interesse dos jogadores</li>
                        <li>Considere criar promoções temporárias na aba "Sale" com preços reduzidos</li>
                        <li>
                          Teste os itens no servidor antes de adicioná-los à Cash Shop para garantir que funcionem
                          corretamente
                        </li>
                        <li>Faça backup do arquivo item_cash_db.yml antes de substituí-lo</li>
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </ScrollArea>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Painel lateral esquerdo - Abas */}
        <div className="lg:col-span-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <List className="h-5 w-5 mr-2" /> Abas
                {tabs.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {tabs.length}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="space-y-4">
                {/* Adicionar nova aba */}
                <div className="space-y-2">
                  <Label htmlFor="new-tab">Adicionar Nova Aba</Label>
                  <Select onValueChange={(value) => addTab(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tipo de aba" />
                    </SelectTrigger>
                    <SelectContent>
                      {AVAILABLE_TABS.map((tab) => (
                        <SelectItem key={tab} value={tab}>
                          {tab}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Lista de abas */}
                <div className="space-y-1">
                  <Label>Abas Criadas</Label>
                  {tabs.length === 0 ? (
                    <div className="text-sm text-muted-foreground p-3 border rounded-md bg-muted/30">
                      Nenhuma aba criada. Selecione um tipo de aba acima para começar.
                    </div>
                  ) : (
                    <ScrollArea className="h-[300px] pr-4">
                      <div className="space-y-1">
                        {tabs.map((tab) => (
                          <div
                            key={tab.id}
                            className={`flex items-center justify-between p-2 rounded-md cursor-pointer ${
                              selectedTabId === tab.id ? "bg-primary/10 border border-primary/30" : "hover:bg-muted"
                            }`}
                            onClick={() => {
                              setSelectedTabId(tab.id)
                              setCurrentTab(tab.name)
                            }}
                          >
                            <div className="flex items-center">
                              <ChevronRight className="h-4 w-4 mr-2" />
                              <span>{tab.name}</span>
                              <Badge variant="outline" className="ml-2">
                                {tab.items.length}
                              </Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={(e) => {
                                e.stopPropagation()
                                removeTab(tab.id)
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center border-t pt-4">
              <Button
                onClick={generateYaml}
                className="w-full"
                disabled={tabs.length === 0 || tabs.every((tab) => tab.items.length === 0)}
              >
                <Save className="h-4 w-4 mr-2" /> Gerar YAML
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Painel central - Conteúdo principal */}
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="editor">Editor</TabsTrigger>
              <TabsTrigger value="preview">Visualizar YAML</TabsTrigger>
            </TabsList>

            <TabsContent value="editor" className="space-y-4 pt-2">
              {selectedTab ? (
                <>
                  {/* Adicionar itens */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center">
                        <Settings className="h-5 w-5 mr-2" /> Adicionar Item à Aba: {selectedTab.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="item-name">Nome do Item (AegisName)</Label>
                          <Input
                            id="item-name"
                            placeholder="Ex: Premium_Ticket"
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                          />
                          <p className="text-xs text-muted-foreground">
                            Use o AegisName do item (ex: Red_Potion, Costume_Cat_Hat)
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="item-price">Preço (Cash Points)</Label>
                          <Input
                            id="item-price"
                            type="number"
                            placeholder="Ex: 1000"
                            value={newItemPrice || ""}
                            onChange={(e) => setNewItemPrice(Number.parseInt(e.target.value) || 0)}
                          />
                          <p className="text-xs text-muted-foreground">
                            Quantidade de cash points necessária para comprar o item
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Button onClick={addItem} disabled={!newItemName || newItemPrice <= 0} className="flex-1">
                          <Plus className="h-4 w-4 mr-2" /> Adicionar Item
                        </Button>

                        {EXAMPLE_ITEMS[selectedTab.name as keyof typeof EXAMPLE_ITEMS] && (
                          <Button variant="outline" size="sm" onClick={() => addExampleItems(selectedTab.name)}>
                            <FileText className="h-4 w-4 mr-2" /> Adicionar Exemplos
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Lista de itens */}
                  <Card>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg flex items-center">
                          <List className="h-5 w-5 mr-2" /> Itens na Aba: {selectedTab.name}
                          <Badge variant="secondary" className="ml-2">
                            {selectedTab.items.length}
                          </Badge>
                        </CardTitle>
                        <div className="relative w-[200px]">
                          <Input
                            placeholder="Pesquisar..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-8"
                          />
                          <Search className="h-4 w-4 absolute left-2.5 top-2.5 text-muted-foreground" />
                          {searchTerm && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="absolute right-1 top-1 h-7 w-7 p-0"
                              onClick={clearSearch}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {selectedTab.items.length === 0 ? (
                        <div className="text-center py-8 border rounded-md bg-muted/30">
                          <Info className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground">
                            Nenhum item adicionado nesta aba. Adicione itens usando o formulário acima.
                          </p>
                        </div>
                      ) : getFilteredItems(selectedTab.items).length === 0 ? (
                        <div className="text-center py-8 border rounded-md bg-muted/30">
                          <Info className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground">Nenhum item encontrado para "{searchTerm}".</p>
                          <Button variant="outline" size="sm" onClick={clearSearch} className="mt-2">
                            Limpar pesquisa
                          </Button>
                        </div>
                      ) : (
                        <ScrollArea className="h-[300px]">
                          <div className="border rounded-md overflow-hidden">
                            <table className="w-full">
                              <thead className="bg-muted/50">
                                <tr>
                                  <th className="px-4 py-2 text-left">Item (AegisName)</th>
                                  <th className="px-4 py-2 text-right">Preço</th>
                                  <th className="px-4 py-2 w-16"></th>
                                </tr>
                              </thead>
                              <tbody>
                                {getFilteredItems(selectedTab.items).map((item) => (
                                  <tr key={item.id} className="border-t">
                                    <td className="px-4 py-2 font-mono text-sm">{item.name}</td>
                                    <td className="px-4 py-2 text-right">{item.price}</td>
                                    <td className="px-4 py-2">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeItem(selectedTab.name, item.id)}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </ScrollArea>
                      )}
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-8">
                      <Info className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                      <h3 className="text-lg font-medium mb-2">Nenhuma aba selecionada</h3>
                      <p className="text-muted-foreground mb-4">
                        Selecione uma aba existente ou crie uma nova para começar a adicionar itens.
                      </p>
                      <Select onValueChange={(value) => addTab(value)}>
                        <SelectTrigger className="w-[200px] mx-auto">
                          <SelectValue placeholder="Criar nova aba" />
                        </SelectTrigger>
                        <SelectContent>
                          {AVAILABLE_TABS.map((tab) => (
                            <SelectItem key={tab} value={tab}>
                              {tab}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="preview">
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <CardTitle className="text-lg">Arquivo YAML Gerado</CardTitle>
                    <div className="flex space-x-2">
                      <Button variant="outline" onClick={copyYaml}>
                        <Copy className="h-4 w-4 mr-2" /> Copiar
                      </Button>
                      <Button variant="default" onClick={downloadYaml}>
                        <Download className="h-4 w-4 mr-2" /> Baixar
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border rounded-md p-1 bg-muted/30">
                    <ScrollArea className="h-[300px] sm:h-[400px]">
                      <Textarea
                        className="font-mono text-sm whitespace-pre resize-none bg-transparent border-0 focus-visible:ring-0 p-2"
                        value={generatedYaml}
                        readOnly
                      />
                    </ScrollArea>
                  </div>

                  <div className="p-4 border rounded-md bg-muted/30">
                    <h4 className="font-medium mb-2 flex items-center">
                      <Info className="h-4 w-4 mr-2" /> Instruções de Instalação
                    </h4>
                    <ol className="list-decimal pl-5 space-y-1 text-sm">
                      <li>Baixe o arquivo YAML gerado clicando no botão "Baixar"</li>
                      <li>
                        Renomeie o arquivo para <code className="bg-muted px-1 rounded">item_cash_db.yml</code> se
                        necessário
                      </li>
                      <li>
                        Coloque o arquivo na pasta correta do seu servidor rAthena:
                        <ul className="list-disc pl-5 mt-1">
                          <li>
                            Para servidores pre-renewal: <code className="bg-muted px-1 rounded">/db/pre-re/item/</code>
                          </li>
                          <li>
                            Para servidores renewal: <code className="bg-muted px-1 rounded">/db/re/item/</code>
                          </li>
                        </ul>
                      </li>
                      <li>Reinicie seu servidor para aplicar as alterações</li>
                    </ol>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

export default CashShopGenerator
