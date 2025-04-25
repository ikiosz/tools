"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash, Copy, FileDown, ArrowLeft, Code } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Define types for our quest generator
type QuestRequirement = {
  id: string
  amount: number
}

type QuestReward = {
  id: string
  amount: number
  isZeny?: boolean
}

export function NpcQuestGenerator() {
  const { toast } = useToast()

  // Basic quest info
  const [questName, setQuestName] = useState("dasdas")
  const [mapName, setMapName] = useState("dasdas")
  const [coordX, setCoordX] = useState("150")
  const [coordY, setCoordY] = useState("150")
  const [direction, setDirection] = useState("3")
  const [npcSprite, setNpcSprite] = useState("412")
  const [npcName, setNpcName] = useState("Mestre das Quests")
  const [npcColor, setNpcColor] = useState("")
  const [scriptHeader, setScriptHeader] = useState("dasdas")

  // Requirements and rewards
  const [requirements, setRequirements] = useState<QuestRequirement[]>([{ id: "121", amount: 1 }])
  const [rewards, setRewards] = useState<QuestReward[]>([{ id: "121", amount: 1, isZeny: false }])

  // Options
  const [announceCompletion, setAnnounceCompletion] = useState(true)

  // UI state
  const [showOutput, setShowOutput] = useState(false)
  const [output, setOutput] = useState("")

  // Add a requirement
  const addRequirement = () => {
    setRequirements([...requirements, { id: "", amount: 1 }])
  }

  // Remove a requirement
  const removeRequirement = (index: number) => {
    setRequirements(requirements.filter((_, i) => i !== index))
  }

  // Update a requirement
  const updateRequirement = (index: number, field: keyof QuestRequirement, value: any) => {
    const newRequirements = [...requirements]
    newRequirements[index] = { ...newRequirements[index], [field]: value }
    setRequirements(newRequirements)
  }

  // Add a reward
  const addReward = () => {
    setRewards([...rewards, { id: "", amount: 1, isZeny: false }])
  }

  // Remove a reward
  const removeReward = (index: number) => {
    setRewards(rewards.filter((_, i) => i !== index))
  }

  // Update a reward
  const updateReward = (index: number, field: keyof QuestReward, value: any) => {
    const newRewards = [...rewards]
    newRewards[index] = { ...newRewards[index], [field]: value }
    setRewards(newRewards)
  }

  // Generate script
  const generateScript = () => {
    try {
      // Validation
      if (!questName.trim() || !mapName.trim() || !npcName.trim()) {
        toast({
          title: "Erro",
          description: "Nome da quest, mapa e nome do NPC são obrigatórios",
          variant: "destructive",
        })
        return
      }

      if (requirements.length === 0) {
        toast({
          title: "Erro",
          description: "Adicione pelo menos um requisito para a quest",
          variant: "destructive",
        })
        return
      }

      // Generate script
      let script = `${mapName},${coordX},${coordY},${direction}\tscript\t${npcName}\t${npcSprite},{\n\n`

      // Initial dialogue
      script += `\tmes "[${npcName}]";\n`
      script += `\tmes "Olá "+strcharinfo(0)+", que bom te ver por aqui!";\n`
      script += `\tmes "Tenho algumas missões que podem ser interessantes para você.";\n`
      script += `\tmes "Escolha uma das opções abaixo:";\n`
      script += `\tnext;\n`
      script += `\tswitch(select("- ${questName}:- Cancelar")) {\n\n`

      // Quest case
      script += `\t// ${questName}\n`
      script += `\tcase 1:\n`
      script += `\t\tmes "[${npcName}]";\n`
      script += `\t\tmes "Para completar esta missão, preciso que você me traga:";\n`

      // Requirements check
      requirements.forEach((req) => {
        script += `\t\tif (countitem(${req.id}) >= ${req.amount}) {\n`
        script += `\t\t\tmes "- ^32CD32${req.amount}x "+getitemname(${req.id})+"^000000";\n`
        script += `\t\t} else {\n`
        script += `\t\t\tmes "- ^FF0000${req.amount}x "+getitemname(${req.id})+"^000000";\n`
        script += `\t\t}\n`
      })

      script += `\t\tnext;\n`

      // Check if player has all items
      script += `\t\tif(`
      requirements.forEach((req, index) => {
        script += `countitem(${req.id}) >= ${req.amount}`
        if (index < requirements.length - 1) script += " && "
      })
      script += `) {\n`

      // Player has all items
      script += `\t\t\tmes "[${npcName}]";\n`
      script += `\t\t\tmes "Você tem todos os itens necessários! Deseja entregá-los agora?";\n`
      script += `\t\t\tnext;\n`
      script += `\t\t\tif(select("- Não:- Sim") == 1) {\n`
      script += `\t\t\t\tmes "[${npcName}]";\n`
      script += `\t\t\t\tmes "Tudo bem, volte quando estiver pronto.";\n`
      script += `\t\t\t\tclose;\n`
      script += `\t\t\t}\n`

      // Complete quest
      script += `\t\t\tmes "[${npcName}]";\n`
      script += `\t\t\tmes "Excelente trabalho! Aqui está sua recompensa.";\n`

      // Delete required items
      requirements.forEach((req) => {
        script += `\t\t\tdelitem ${req.id}, ${req.amount};\n`
      })

      // Give rewards
      rewards.forEach((reward) => {
        if (reward.isZeny) {
          script += `\t\t\tset Zeny, Zeny + ${reward.amount};\n`
        } else {
          script += `\t\t\tgetitem ${reward.id}, ${reward.amount};\n`
        }
      })

      // Announce completion if enabled
      if (announceCompletion) {
        script += `\t\t\tannounce "[${npcName}] O jogador "+strcharinfo(0)+" completou a missão [${questName}]!", bc_all;\n`
      }

      script += `\t\t\tclose;\n`
      script += `\t\t}\n`

      // Player doesn't have all items
      script += `\t\tmes "[${npcName}]";\n`
      script += `\t\tmes "Você ainda não tem todos os itens necessários.";\n`
      script += `\t\tclose;\n\n`

      // Cancel case
      script += `\tcase 2: // Cancelar\n`
      script += `\t\tmes "[${npcName}]";\n`
      script += `\t\tmes "Volte quando estiver pronto para continuar.";\n`
      script += `\t\tclose;\n`
      script += `\t}\n`
      script += `}`

      setOutput(script)
      setShowOutput(true)

      toast({
        title: "Sucesso",
        description: "Script gerado com sucesso!",
      })
    } catch (error) {
      console.error("Error generating script:", error)
      toast({
        title: "Erro",
        description: `Erro ao gerar script: ${error instanceof Error ? error.message : String(error)}`,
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
        description: "Script copiado para a área de transferência",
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

  // Download script file
  const downloadScript = () => {
    try {
      const element = document.createElement("a")
      const file = new Blob([output], { type: "text/plain" })
      element.href = URL.createObjectURL(file)
      element.download = `${questName.replace(/\s+/g, "_")}.txt`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    } catch (error) {
      console.error("Error downloading script:", error)
      toast({
        title: "Erro",
        description: "Não foi possível baixar o arquivo",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="w-full">
      {!showOutput ? (
        // Form view - Configuration
        <ScrollArea className="h-[calc(100vh-200px)] pr-4">
          <div className="space-y-4 pb-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white">1</div>
              <div>
                <h3 className="font-medium">Configuração</h3>
                <p className="text-sm text-muted-foreground">Preencha os detalhes</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quest-name" className="flex items-center">
                  Nome da Quest <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="quest-name"
                  value={questName}
                  onChange={(e) => setQuestName(e.target.value)}
                  placeholder="Ex: Coletando Jellopy"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="map-name" className="flex items-center">
                  Mapa <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="map-name"
                  value={mapName}
                  onChange={(e) => setMapName(e.target.value)}
                  placeholder="Ex: prontera"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="coord-x">Coordenada X</Label>
                <Input id="coord-x" value={coordX} onChange={(e) => setCoordX(e.target.value)} placeholder="Ex: 150" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="coord-y">Coordenada Y</Label>
                <Input id="coord-y" value={coordY} onChange={(e) => setCoordY(e.target.value)} placeholder="Ex: 150" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="direction">Direção</Label>
                <Select value={direction} onValueChange={setDirection}>
                  <SelectTrigger id="direction">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Norte</SelectItem>
                    <SelectItem value="1">Noroeste</SelectItem>
                    <SelectItem value="2">Oeste</SelectItem>
                    <SelectItem value="3">Sudoeste</SelectItem>
                    <SelectItem value="4">Sul</SelectItem>
                    <SelectItem value="5">Sudeste</SelectItem>
                    <SelectItem value="6">Leste</SelectItem>
                    <SelectItem value="7">Nordeste</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="npc-sprite">Sprite</Label>
                <Input
                  id="npc-sprite"
                  value={npcSprite}
                  onChange={(e) => setNpcSprite(e.target.value)}
                  placeholder="Ex: 412"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="script-header">Cabeçalho do Script</Label>
                <Textarea
                  id="script-header"
                  value={scriptHeader}
                  onChange={(e) => setScriptHeader(e.target.value)}
                  placeholder="Cabeçalho opcional"
                  className="h-20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="npc-color">Cor do Nome do NPC</Label>
                <Input
                  id="npc-color"
                  value={npcColor}
                  onChange={(e) => setNpcColor(e.target.value)}
                  placeholder="Ex: FF0000"
                />
                <p className="text-xs text-muted-foreground">Código hexadecimal sem #</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="npc-name">Nome do NPC</Label>
                <Input
                  id="npc-name"
                  value={npcName}
                  onChange={(e) => setNpcName(e.target.value)}
                  placeholder="Ex: Mestre das Quests"
                />
              </div>
            </div>

            {/* Requirements */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center">
                  Requisitos <span className="text-red-500 ml-1">*</span>
                </Label>
                <Button variant="outline" size="sm" onClick={addRequirement}>
                  <Plus className="h-3 w-3 mr-1" /> Adicionar Requisito
                </Button>
              </div>

              {requirements.map((req, index) => (
                <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
                  <div>
                    <Label className="text-xs">ID do Item</Label>
                    <Input
                      value={req.id}
                      onChange={(e) => updateRequirement(index, "id", e.target.value)}
                      placeholder="Ex: 501"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Quantidade</Label>
                    <Input
                      type="number"
                      value={req.amount}
                      onChange={(e) => updateRequirement(index, "amount", Number(e.target.value))}
                      min="1"
                    />
                  </div>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => removeRequirement(index)}
                    disabled={requirements.length <= 1}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Rewards */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center">
                  Recompensas <span className="text-red-500 ml-1">*</span>
                </Label>
                <Button variant="outline" size="sm" onClick={addReward}>
                  <Plus className="h-3 w-3 mr-1" /> Adicionar Recompensa
                </Button>
              </div>

              {rewards.map((reward, index) => (
                <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
                  <div>
                    <Label className="text-xs">ID do Item</Label>
                    <Input
                      value={reward.id}
                      onChange={(e) => updateReward(index, "id", e.target.value)}
                      placeholder="Ex: 501"
                      disabled={reward.isZeny}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Quantidade</Label>
                    <Input
                      type="number"
                      value={reward.amount}
                      onChange={(e) => updateReward(index, "amount", Number(e.target.value))}
                      min="1"
                    />
                  </div>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => removeReward(index)}
                    disabled={rewards.length <= 1}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              <div className="flex items-center space-x-2 mt-2">
                <Checkbox
                  id="add-zeny-reward"
                  checked={rewards.some((r) => r.isZeny)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setRewards([...rewards, { id: "zeny", amount: 1000, isZeny: true }])
                    } else {
                      setRewards(rewards.filter((r) => !r.isZeny))
                    }
                  }}
                />
                <Label htmlFor="add-zeny-reward">Adicionar Recompensa de Zeny</Label>
              </div>
            </div>

            {/* Options */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="announce-completion"
                checked={announceCompletion}
                onCheckedChange={(checked) => setAnnounceCompletion(!!checked)}
              />
              <Label htmlFor="announce-completion">Anunciar conclusão da quest?</Label>
            </div>

            {/* Generate button */}
            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setShowOutput(false)}>
                <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
              </Button>
              <Button onClick={generateScript} className="bg-blue-600 hover:bg-blue-700">
                <Code className="h-4 w-4 mr-2" /> Gerar
              </Button>
            </div>
          </div>
        </ScrollArea>
      ) : (
        // Output view - Code
        <ScrollArea className="h-[calc(100vh-200px)] pr-4">
          <div className="space-y-4 pb-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-600 text-white">2</div>
              <div>
                <h3 className="font-medium">Código</h3>
                <p className="text-sm text-muted-foreground">Visualize o resultado</p>
              </div>
            </div>

            <div className="border rounded-md p-4 theme-card overflow-auto max-h-[400px]">
              <pre className="text-sm font-mono whitespace-pre-wrap">{output}</pre>
            </div>

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setShowOutput(false)}>
                <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={copyToClipboard}>
                  <Copy className="h-4 w-4 mr-2" /> Copiar
                </Button>
                <Button variant="outline" onClick={downloadScript}>
                  <FileDown className="h-4 w-4 mr-2" /> Baixar
                </Button>
              </div>
            </div>
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
