"use client"

import { encodeCp1252 } from "@/lib/encoding"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash, Copy, FileDown, ArrowLeft, Code, Gift, Star, HelpCircle, Coins, Award } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card, CardContent } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Define types for our quest generator
type QuestRequirement = {
  id: string
  amount: number
}

type RewardType = "item" | "zeny" | "exp"

type QuestReward = {
  id: string
  amount: number
  type: RewardType
}

type QuestDifficulty = "easy" | "medium" | "hard"

// Adicionar novos tipos para requisitos de nível e classe
// Após a definição dos tipos existentes (QuestRequirement, QuestReward, QuestDifficulty)
type ClassRequirement = {
  id: number
  name: string
  selected: boolean
}

export function NpcQuestGenerator() {
  const { toast } = useToast()

  // Basic quest info
  const [questName, setQuestName] = useState("")
  const [mapName, setMapName] = useState("")
  const [coordX, setCoordX] = useState("150")
  const [coordY, setCoordY] = useState("150")
  const [direction, setDirection] = useState("3")
  const [npcSprite, setNpcSprite] = useState("4_F_KAFRA1")
  const [npcName, setNpcName] = useState("Aventureiro Experiente")
  const [npcColor, setNpcColor] = useState("")
  const [scriptHeader, setScriptHeader] = useState(
    "//===== Script gerado pelo RO Tools =====\n//= Quest: {NOME_DA_QUEST}\n//===== Criado em: " +
      new Date().toLocaleDateString() +
      " =====",
  )
  const [questDifficulty, setQuestDifficulty] = useState<QuestDifficulty>("medium")
  const [questRepeat, setQuestRepeat] = useState(false)

  // Adicionar novos estados para requisitos de nível e classe
  // Após os estados existentes, antes de "// Requirements and rewards"
  const [levelRequired, setLevelRequired] = useState(false)
  const [minLevel, setMinLevel] = useState(1)
  const [maxLevel, setMaxLevel] = useState(99)

  const [classRequired, setClassRequired] = useState(false)
  const [classRequirements, setClassRequirements] = useState<ClassRequirement[]>([
    { id: 0, name: "Aprendiz", selected: false },
    { id: 1, name: "Espadachim", selected: false },
    { id: 2, name: "Mago", selected: false },
    { id: 3, name: "Arqueiro", selected: false },
    { id: 4, name: "Noviço", selected: false },
    { id: 5, name: "Mercador", selected: false },
    { id: 6, name: "Gatuno", selected: false },
    { id: 7, name: "Cavaleiro", selected: false },
    { id: 8, name: "Sacerdote", selected: false },
    { id: 9, name: "Bruxo", selected: false },
    { id: 10, name: "Ferreiro", selected: false },
    { id: 11, name: "Caçador", selected: false },
    { id: 12, name: "Mercenário", selected: false },
  ])

  // Requirements and rewards
  const [requirements, setRequirements] = useState<QuestRequirement[]>([{ id: "501", amount: 5 }])
  const [rewards, setRewards] = useState<QuestReward[]>([{ id: "512", amount: 1, type: "item" }])

  // Options
  const [announceCompletion, setAnnounceCompletion] = useState(true)
  const [enableItemChecks, setEnableItemChecks] = useState(true)
  const [addSpecialEffect, setAddSpecialEffect] = useState(false)
  const [questStyle, setQuestStyle] = useState("formal")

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
    setRewards([...rewards, { id: "", amount: 1, type: "item" }])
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

  // Get greeting based on style
  const getGreeting = () => {
    const playerName = '"+strcharinfo(0)+"'

    switch (questStyle) {
      case "formal":
        return `Saudações, aventureiro ${playerName}. Preciso de sua assistência em uma importante tarefa.`
      case "friendly":
        return `Ei, ${playerName}! Que bom ver você! Estava esperando por alguém para me ajudar.`
      case "mysterious":
        return `Hmm... você parece ser ${playerName}, não é? Tenho algo... interessante para propor.`
      default:
        return `Olá ${playerName}! Preciso de sua ajuda com uma missão.`
    }
  }

  // Get quest description based on difficulty
  const getQuestDescription = () => {
    switch (questDifficulty) {
      case "easy":
        return "Tenho uma tarefa simples que qualquer aventureiro iniciante pode realizar."
      case "medium":
        return "Esta missão requer alguma experiência e habilidade para ser completada."
      case "hard":
        return "Atenção! Esta é uma missão perigosa que apenas os mais corajosos devem aceitar."
      default:
        return "Tenho uma missão importante que precisa ser realizada."
    }
  }

  // Get completion message based on style
  const getCompletionMessage = () => {
    switch (questStyle) {
      case "formal":
        return "Excelente trabalho. Sua eficiência é admirável. Como acordado, aqui está sua recompensa."
      case "friendly":
        return "Uau! Você conseguiu! Sabia que podia contar com você. Aqui está o que prometi!"
      case "mysterious":
        return "Impressionante... você provou seu valor. Aceite esta recompensa, embora seja apenas o começo..."
      default:
        return "Muito bem! Você completou a missão com sucesso. Aqui está sua recompensa."
    }
  }

  // Modificar a função generateScript para incluir verificações de nível e classe
  // Dentro da função generateScript, após a validação inicial e antes de gerar o script
  // Adicionar esta lógica após a linha "// Generate script"
  const generateScript = () => {
    try {
      // Validation
      if (!questName.trim() || !mapName.trim() || !npcName.trim()) {
        toast({
          title: "Campos incompletos",
          description: "Preencha o nome da quest, mapa e nome do NPC",
          variant: "destructive",
        })
        return
      }

      if (requirements.length === 0) {
        toast({
          title: "Sem requisitos",
          description: "Adicione pelo menos um item requisito para a quest",
          variant: "destructive",
        })
        return
      }

      // Verificar se pelo menos uma classe está selecionada quando classRequired é true
      if (classRequired && !classRequirements.some((c) => c.selected)) {
        toast({
          title: "Nenhuma classe selecionada",
          description: "Selecione pelo menos uma classe ou desative o requisito de classe",
          variant: "destructive",
        })
        return
      }

      // Generate script
      const NOME_DA_QUEST = questName
      // Nome de variável permanente seguro (sem acentos/pontuação) para o rAthena
      const questVarName = questName
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^A-Za-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .toUpperCase()
        // "QUEST_" + 24 caracteres: fica dentro do limite de nome de variável do rAthena
        .slice(0, 24) || "MISSAO"
      // Coordenadas/direção com defaults seguros quando vazias
      const safeCoordX = coordX.trim() || "0"
      const safeCoordY = coordY.trim() || "0"
      const safeDirection = direction.trim() || "0"
      // Ignorar requisitos com ID de item vazio para não gerar sintaxe quebrada
      const validRequirements = requirements.filter((req) => String(req.id).trim() !== "")
      let script = scriptHeader.replace("{NOME_DA_QUEST}", NOME_DA_QUEST) + "\n\n"

      // NPC header
      script += `${mapName},${safeCoordX},${safeCoordY},${safeDirection}\tscript\t${npcName}\t${npcSprite},{\n\n`

      // Verificações de nível e classe
      if (levelRequired || classRequired) {
        script += `\t// Verificações de requisitos de personagem\n`

        if (levelRequired) {
          script += `\tif (BaseLevel < ${minLevel} || BaseLevel > ${maxLevel}) {\n`
          script += `\t\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`
          if (minLevel === maxLevel) {
            script += `\t\tmes "Você precisa ser exatamente nível ${minLevel} para aceitar esta missão.";\n`
          } else if (maxLevel < 99) {
            script += `\t\tmes "Esta missão é apenas para aventureiros de nível ${minLevel} a ${maxLevel}.";\n`
          } else {
            script += `\t\tmes "Você precisa ser pelo menos nível ${minLevel} para aceitar esta missão.";\n`
          }
          script += `\t\tclose;\n`
          script += `\t}\n\n`
        }

        if (classRequired) {
          const selectedClasses = classRequirements.filter((c) => c.selected)
          if (selectedClasses.length > 0) {
            script += `\tif (!(`
            selectedClasses.forEach((cls, index) => {
              script += `Class == ${cls.id}`
              if (index < selectedClasses.length - 1) script += " || "
            })
            script += `)) {\n`
            script += `\t\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`

            if (selectedClasses.length === 1) {
              script += `\t\tmes "Apenas ${selectedClasses[0].name}s podem aceitar esta missão.";\n`
            } else {
              script += `\t\tmes "Esta missão é apenas para as seguintes classes:\\n`
              selectedClasses.forEach((cls, index) => {
                script += cls.name
                if (index < selectedClasses.length - 1) script += ", "
              })
              script += `.";\n`
            }

            script += `\t\tclose;\n`
            script += `\t}\n\n`
          }
        }
      }

      // Controle de repetição. Antes: com "repetível" ligado a quest só podia
      // ser feita UMA vez (a variável nunca zerava e "F_ClearDaily" não existe
      // no rAthena); com ele desligado dava para repetir infinitamente.
      if (questRepeat) {
        script += `\t// Quest repetível: libera de novo 24h depois de concluir\n`
        script += `\tif (QUEST_${questVarName} > gettimetick(2)) {\n`
        script += `\t\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`
        script += `\t\tmes "Você já completou esta missão recentemente.";\n`
        script += `\t\tmes "Volte mais tarde para uma nova tarefa.";\n`
        script += `\t\tclose;\n`
        script += `\t}\n\n`
      } else {
        script += `\t// Quest única: só pode ser concluída uma vez por personagem\n`
        script += `\tif (QUEST_${questVarName}) {\n`
        script += `\t\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`
        script += `\t\tmes "Você já completou esta missão. Obrigado pela ajuda!";\n`
        script += `\t\tclose;\n`
        script += `\t}\n\n`
      }

      // Initial dialogue
      script += `\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`
      script += `\tmes "${getGreeting()}";\n`
      script += `\tmes "${getQuestDescription()}";\n`
      script += `\tmes "Gostaria de saber mais sobre a missão [${questName}]?";\n`
      script += `\tnext;\n`
      script += `\tswitch(select("- Quero saber mais:- Estou ocupado agora")) {\n\n`

      // Quest case
      script += `\t// Detalhes da missão\n`
      script += `\tcase 1:\n`
      script += `\t\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`
      script += `\t\tmes "Ótimo! Para esta missão, preciso que você colete:";\n`

      // Requirements check
      validRequirements.forEach((req) => {
        script += `\t\tif (countitem(${req.id}) >= ${req.amount}) {\n`
        script += `\t\t\tmes "- ^00FF00${req.amount}x "+getitemname(${req.id})+"^000000 ✓";\n`
        script += `\t\t} else {\n`
        script += `\t\t\tmes "- ^FF6347${req.amount}x "+getitemname(${req.id})+"^000000";\n`
        script += `\t\t}\n`
      })

      script += `\t\tnext;\n`

      // Check if player has all items
      script += `\t\tif(`
      if (validRequirements.length === 0) {
        script += `1`
      } else {
        validRequirements.forEach((req, index) => {
          script += `countitem(${req.id}) >= ${req.amount}`
          if (index < validRequirements.length - 1) script += " && "
        })
      }
      script += `) {\n`

      // Player has all items
      script += `\t\t\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`
      script += `\t\t\tmes "Incrível! Você já tem tudo o que preciso.";\n`
      script += `\t\t\tmes "Deseja entregar os itens e concluir a missão agora?";\n`
      script += `\t\t\tnext;\n`
      script += `\t\t\tif(select("- Ainda não:- Sim, entregar agora") == 1) {\n`
      script += `\t\t\t\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`
      script += `\t\t\t\tmes "Sem problemas. Volte quando estiver pronto.";\n`
      script += `\t\t\t\tclose;\n`
      script += `\t\t\t}\n`

      // Complete quest
      script += `\t\t\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`
      script += `\t\t\tmes "${getCompletionMessage()}";\n`

      // Delete required items
      validRequirements.forEach((req) => {
        script += `\t\t\tdelitem ${req.id}, ${req.amount};\n`
      })

      // Give rewards
      rewards.forEach((reward) => {
        if (reward.type === "zeny") {
          script += `\t\t\tset Zeny, Zeny + ${reward.amount};\n`
          script += `\t\t\tmes "- Recebeu ${reward.amount} Zeny";\n`
        } else if (reward.type === "exp") {
          script += `\t\t\tgetexp ${reward.amount}, 0;\n`
          script += `\t\t\tmes "- Recebeu ${reward.amount} pontos de experiência";\n`
        } else if (String(reward.id).trim() !== "") {
          script += `\t\t\tgetitem ${reward.id}, ${reward.amount};\n`
          script += `\t\t\tmes "- Recebeu ${reward.amount}x "+getitemname(${reward.id});\n`
        }
      })

      // Special effect
      if (addSpecialEffect) {
        script += `\t\t\tspecialeffect EF_BLESSING;\n`
      }

      // Marca a quest como concluída
      if (questRepeat) {
        script += `\t\t\tQUEST_${questVarName} = gettimetick(2) + 86400; // libera de novo em 24h\n`
      } else {
        script += `\t\t\tQUEST_${questVarName} = 1;\n`
      }

      // Announce completion if enabled
      if (announceCompletion) {
        script += `\t\t\tannounce "[${npcName}] O aventureiro "+strcharinfo(0)+" completou a missão [${questName}]!", bc_all;\n`
      }

      script += `\t\t\tclose;\n`
      script += `\t\t}\n`

      // Player doesn't have all items
      script += `\t\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`
      script += `\t\tmes "Vejo que você ainda não conseguiu todos os itens.";\n`

      if (enableItemChecks) {
        script += `\t\tmes "Aqui está o que ainda falta:";\n`
        validRequirements.forEach((req) => {
          script += `\t\tif (countitem(${req.id}) < ${req.amount}) {\n`
          script += `\t\t\tmes "- ^FF6347"+(${req.amount}-(countitem(${req.id})))+"x "+getitemname(${req.id})+"^000000 faltando;";\n`
          script += `\t\t}\n`
        })
      } else {
        script += `\t\tmes "Volte quando tiver coletado todos os itens necessários.";\n`
      }

      script += `\t\tclose;\n\n`

      // Cancel case
      script += `\tcase 2: // Recusar\n`
      script += `\t\tmes "[${npcColor ? "^" + npcColor : ""}${npcName}^000000]";\n`
      script += `\t\tmes "Compreendo. Nem todos estão disponíveis para ajudar.";\n`
      script += `\t\tmes "Se mudar de ideia, estarei aqui.";\n`
      script += `\t\tclose;\n`
      script += `\t}\n`
      script += `}`

      setOutput(script)
      setShowOutput(true)

      toast({
        title: "Script criado!",
        description: "Seu script de quest foi gerado com sucesso",
      })
    } catch (error) {
      console.error("Error generating script:", error)
      toast({
        title: "Erro no script",
        description: `Não foi possível gerar o script: ${error instanceof Error ? error.message : String(error)}`,
        variant: "destructive",
      })
    }
  }

  // Copy to clipboard
  const copyToClipboard = () => {
    try {
      navigator.clipboard.writeText(output)
      toast({
        title: "Copiado!",
        description: "Script copiado para a área de transferência",
      })
    } catch (error) {
      console.error("Error copying to clipboard:", error)
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar o texto",
        variant: "destructive",
      })
    }
  }

  // Download script file
  const downloadScript = () => {
    try {
      const element = document.createElement("a")
      const file = new Blob([encodeCp1252(output).bytes], { type: "text/plain;charset=windows-1252" }) // ANSI: o rAthena/cliente não entendem acentos em UTF-8
      element.href = URL.createObjectURL(file)
      element.download = `quest_${questName.replace(/\s+/g, "_").toLowerCase()}.txt`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    } catch (error) {
      console.error("Error downloading script:", error)
      toast({
        title: "Erro ao baixar",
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
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-600 text-white">
                  <Star className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-medium">Criador de Quests Avançado</h3>
                  <p className="text-sm text-muted-foreground">Crie scripts de quests personalizados</p>
                </div>
              </div>
            </div>

            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid grid-cols-4 mb-4">
                <TabsTrigger value="basic">Informações Básicas</TabsTrigger>
                <TabsTrigger value="requirements">Requisitos</TabsTrigger>
                <TabsTrigger value="rewards">Recompensas</TabsTrigger>
                <TabsTrigger value="options">Opções</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <Card className="border-emerald-200 dark:border-emerald-900">
                  <CardContent className="pt-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="quest-name" className="flex items-center">
                          Nome da Quest <span className="text-red-500 ml-1">*</span>
                        </Label>
                        <Input
                          id="quest-name"
                          value={questName}
                          onChange={(e) => setQuestName(e.target.value)}
                          placeholder="Ex: A Busca pelo Cristal Perdido"
                          className="border-emerald-200 dark:border-emerald-800"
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
                          className="border-emerald-200 dark:border-emerald-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="coord-x">Coordenada X</Label>
                        <Input
                          id="coord-x"
                          value={coordX}
                          onChange={(e) => setCoordX(e.target.value)}
                          placeholder="Ex: 150"
                          className="border-emerald-200 dark:border-emerald-800"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="coord-y">Coordenada Y</Label>
                        <Input
                          id="coord-y"
                          value={coordY}
                          onChange={(e) => setCoordY(e.target.value)}
                          placeholder="Ex: 150"
                          className="border-emerald-200 dark:border-emerald-800"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="direction">Direção</Label>
                        <Select value={direction} onValueChange={setDirection}>
                          <SelectTrigger id="direction" className="border-emerald-200 dark:border-emerald-800">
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
                        <Label htmlFor="npc-sprite">Sprite do NPC</Label>
                        <Input
                          id="npc-sprite"
                          value={npcSprite}
                          onChange={(e) => setNpcSprite(e.target.value)}
                          placeholder="Ex: 4_F_KAFRA1"
                          className="border-emerald-200 dark:border-emerald-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="npc-name">Nome do NPC</Label>
                        <Input
                          id="npc-name"
                          value={npcName}
                          onChange={(e) => setNpcName(e.target.value)}
                          placeholder="Ex: Aventureiro Experiente"
                          className="border-emerald-200 dark:border-emerald-800"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="npc-color">Cor do Nome do NPC</Label>
                        <Input
                          id="npc-color"
                          value={npcColor}
                          onChange={(e) => setNpcColor(e.target.value)}
                          placeholder="Ex: 00FF00"
                          className="border-emerald-200 dark:border-emerald-800"
                        />
                        <p className="text-xs text-muted-foreground">Código hexadecimal sem #</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Estilo de Diálogo</Label>
                      <RadioGroup value={questStyle} onValueChange={setQuestStyle} className="flex space-x-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="formal" id="formal" />
                          <Label htmlFor="formal">Formal</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="friendly" id="friendly" />
                          <Label htmlFor="friendly">Amigável</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="mysterious" id="mysterious" />
                          <Label htmlFor="mysterious">Misterioso</Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label>Dificuldade da Quest</Label>
                      <RadioGroup
                        value={questDifficulty}
                        onValueChange={(value: QuestDifficulty) => setQuestDifficulty(value)}
                        className="flex space-x-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="easy" id="easy" />
                          <Label htmlFor="easy">Fácil</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="medium" id="medium" />
                          <Label htmlFor="medium">Média</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="hard" id="hard" />
                          <Label htmlFor="hard">Difícil</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="requirements" className="space-y-4">
                <Card className="border-emerald-200 dark:border-emerald-900">
                  <CardContent className="pt-4 space-y-4">
                    <div className="space-y-2">
                      <Label>Requisitos de Personagem</Label>

                      <div className="space-y-4">
                        <div className="flex items-center space-x-2 group hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded px-2 py-1 transition-colors">
                          <Checkbox
                            id="level-required"
                            checked={levelRequired}
                            onCheckedChange={(checked) => setLevelRequired(!!checked)}
                            className="border-emerald-400 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                          />
                          <Label
                            htmlFor="level-required"
                            className="cursor-pointer w-full group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors"
                            onClick={() => setLevelRequired(!levelRequired)}
                          >
                            Requisito de Nível
                          </Label>
                        </div>

                        {levelRequired && (
                          <div className="grid grid-cols-2 gap-4 pl-6">
                            <div className="space-y-2">
                              <Label htmlFor="min-level">Nível Mínimo</Label>
                              <Input
                                id="min-level"
                                type="number"
                                value={minLevel}
                                onChange={(e) => setMinLevel(Number(e.target.value))}
                                min="1"
                                max="99"
                                className="border-emerald-200 dark:border-emerald-800 focus:border-emerald-500 focus:ring-emerald-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="max-level">Nível Máximo</Label>
                              <Input
                                id="max-level"
                                type="number"
                                value={maxLevel}
                                onChange={(e) => setMaxLevel(Number(e.target.value))}
                                min={minLevel}
                                max="99"
                                className="border-emerald-200 dark:border-emerald-800 focus:border-emerald-500 focus:ring-emerald-500"
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex items-center space-x-2 group hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded px-2 py-1 transition-colors">
                          <Checkbox
                            id="class-required"
                            checked={classRequired}
                            onCheckedChange={(checked) => setClassRequired(!!checked)}
                            className="border-emerald-400 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                          />
                          <Label
                            htmlFor="class-required"
                            className="cursor-pointer w-full group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors"
                            onClick={() => setClassRequired(!classRequired)}
                          >
                            Requisito de Classe
                          </Label>
                        </div>

                        {classRequired && (
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pl-6">
                            {classRequirements.map((cls) => (
                              <div
                                key={cls.id}
                                className="flex items-center space-x-2 group hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded px-2 py-1 transition-colors"
                              >
                                <Checkbox
                                  id={`class-${cls.id}`}
                                  checked={cls.selected}
                                  onCheckedChange={(checked) => {
                                    const newClassRequirements = [...classRequirements]
                                    newClassRequirements[cls.id].selected = !!checked
                                    setClassRequirements(newClassRequirements)
                                  }}
                                  className="border-emerald-400 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                                />
                                <Label
                                  htmlFor={`class-${cls.id}`}
                                  className="cursor-pointer w-full group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors"
                                  onClick={() => {
                                    const newClassRequirements = [...classRequirements]
                                    newClassRequirements[cls.id].selected = !cls.selected
                                    setClassRequirements(newClassRequirements)
                                  }}
                                >
                                  {cls.name}
                                </Label>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Requirements */}
                    <div className="space-y-2 mt-6">
                      <div className="flex items-center justify-between">
                        <Label className="flex items-center">
                          Itens Necessários <span className="text-red-500 ml-1">*</span>
                        </Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={addRequirement}
                          className="border-emerald-500 text-emerald-600 hover:text-emerald-700"
                        >
                          <Plus className="h-3 w-3 mr-1" /> Adicionar Item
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
                              className="border-emerald-200 dark:border-emerald-800"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Quantidade</Label>
                            <Input
                              type="number"
                              value={req.amount}
                              onChange={(e) => updateRequirement(index, "amount", Number(e.target.value))}
                              min="1"
                              className="border-emerald-200 dark:border-emerald-800"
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
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="rewards" className="space-y-4">
                <Card className="border-emerald-200 dark:border-emerald-900">
                  <CardContent className="pt-4 space-y-4">
                    {/* Rewards */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="flex items-center">
                          Recompensas <span className="text-red-500 ml-1">*</span>
                        </Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={addReward}
                          className="border-emerald-500 text-emerald-600 hover:text-emerald-700"
                        >
                          <Gift className="h-3 w-3 mr-1" /> Adicionar Recompensa
                        </Button>
                      </div>

                      <TooltipProvider delayDuration={300}>
                        {rewards.map((reward, index) => (
                          <div
                            key={index}
                            className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end bg-slate-50 dark:bg-slate-900 p-3 rounded-md mb-3"
                          >
                            <div>
                              <Label className="text-xs mb-2 block">Tipo de Recompensa</Label>
                              <Select
                                value={reward.type}
                                onValueChange={(value: RewardType) => updateReward(index, "type", value)}
                              >
                                <SelectTrigger className="border-emerald-200 dark:border-emerald-800">
                                  <SelectValue placeholder="Selecione o tipo" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="item">
                                    <div className="flex items-center">
                                      <Gift className="h-4 w-4 mr-2 text-emerald-600" />
                                      <span>Item</span>
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="zeny">
                                    <div className="flex items-center">
                                      <Coins className="h-4 w-4 mr-2 text-yellow-600" />
                                      <span>Zeny</span>
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="exp">
                                    <div className="flex items-center">
                                      <Award className="h-4 w-4 mr-2 text-blue-600" />
                                      <span>EXP</span>
                                    </div>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              <div className="mt-1">
                                {reward.type === "item" && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <div className="flex items-center text-xs text-muted-foreground">
                                        <HelpCircle className="h-3 w-3 mr-1" />
                                        <span>Item específico do jogo</span>
                                      </div>
                                    </TooltipTrigger>
                                    <TooltipContent side="bottom" className="max-w-xs">
                                      <p>
                                        Recompensa com um item específico do jogo. Você precisará fornecer o ID do item.
                                      </p>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        Exemplo: Poção, Equipamento, etc.
                                      </p>
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                                {reward.type === "zeny" && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <div className="flex items-center text-xs text-muted-foreground">
                                        <HelpCircle className="h-3 w-3 mr-1" />
                                        <span>Dinheiro do jogo</span>
                                      </div>
                                    </TooltipTrigger>
                                    <TooltipContent side="bottom" className="max-w-xs">
                                      <p>
                                        Recompensa com dinheiro do jogo (Zeny). O jogador receberá a quantidade
                                        especificada adicionada ao seu saldo atual.
                                      </p>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        Comando usado: set Zeny, Zeny + [quantidade]
                                      </p>
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                                {reward.type === "exp" && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <div className="flex items-center text-xs text-muted-foreground">
                                        <HelpCircle className="h-3 w-3 mr-1" />
                                        <span>Pontos de experiência</span>
                                      </div>
                                    </TooltipTrigger>
                                    <TooltipContent side="bottom" className="max-w-xs">
                                      <p>
                                        Recompensa com pontos de experiência (EXP). O jogador receberá a quantidade
                                        especificada de EXP base.
                                      </p>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        Comando usado: getexp [quantidade], 0
                                      </p>
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                              </div>
                            </div>
                            <div>
                              <Label className="text-xs">ID/Tipo</Label>
                              <Input
                                value={reward.id}
                                onChange={(e) => updateReward(index, "id", e.target.value)}
                                placeholder={
                                  reward.type === "zeny" ? "Zeny" : reward.type === "exp" ? "EXP" : "Ex: 501"
                                }
                                disabled={reward.type === "zeny" || reward.type === "exp"}
                                className="border-emerald-200 dark:border-emerald-800"
                              />
                            </div>
                            <div>
                              <Label className="text-xs">Quantidade</Label>
                              <Input
                                type="number"
                                value={reward.amount}
                                onChange={(e) => updateReward(index, "amount", Number(e.target.value))}
                                min="1"
                                className="border-emerald-200 dark:border-emerald-800"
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
                      </TooltipProvider>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="options" className="space-y-4">
                <Card className="border-emerald-200 dark:border-emerald-900">
                  <CardContent className="pt-4 space-y-4">
                    {/* Options */}
                    <div className="space-y-2">
                      <Label>Opções Adicionais</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div className="flex items-center space-x-2 group hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded px-2 py-1 transition-colors">
                          <Checkbox
                            id="announce-completion"
                            checked={announceCompletion}
                            onCheckedChange={(checked) => setAnnounceCompletion(!!checked)}
                            className="border-emerald-400 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                          />
                          <Label
                            htmlFor="announce-completion"
                            className="cursor-pointer w-full group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors"
                            onClick={() => setAnnounceCompletion(!announceCompletion)}
                          >
                            Anunciar conclusão da quest
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2 group hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded px-2 py-1 transition-colors">
                          <Checkbox
                            id="enable-item-checks"
                            checked={enableItemChecks}
                            onCheckedChange={(checked) => setEnableItemChecks(!!checked)}
                            className="border-emerald-400 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                          />
                          <Label
                            htmlFor="enable-item-checks"
                            className="cursor-pointer w-full group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors"
                            onClick={() => setEnableItemChecks(!enableItemChecks)}
                          >
                            Mostrar itens faltantes
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2 group hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded px-2 py-1 transition-colors">
                          <Checkbox
                            id="add-special-effect"
                            checked={addSpecialEffect}
                            onCheckedChange={(checked) => setAddSpecialEffect(!!checked)}
                            className="border-emerald-400 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                          />
                          <Label
                            htmlFor="add-special-effect"
                            className="cursor-pointer w-full group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors"
                            onClick={() => setAddSpecialEffect(!addSpecialEffect)}
                          >
                            Adicionar efeito visual
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2 group hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded px-2 py-1 transition-colors">
                          <Checkbox
                            id="quest-repeat"
                            checked={questRepeat}
                            onCheckedChange={(checked) => setQuestRepeat(!!checked)}
                            className="border-emerald-400 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                          />
                          <Label
                            htmlFor="quest-repeat"
                            className="cursor-pointer w-full group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors"
                            onClick={() => setQuestRepeat(!questRepeat)}
                          >
                            Quest repetível (diária)
                          </Label>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="script-header">Cabeçalho do Script</Label>
                      <Textarea
                        id="script-header"
                        value={scriptHeader}
                        onChange={(e) => setScriptHeader(e.target.value)}
                        placeholder="Cabeçalho opcional"
                        className="h-20 border-emerald-200 dark:border-emerald-800"
                      />
                      <p className="text-xs text-muted-foreground">
                        Use {"{NOME_DA_QUEST}"} para inserir o nome da quest automaticamente
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Generate button */}
            <div className="flex justify-end pt-4">
              <Button onClick={generateScript} className="bg-emerald-600 hover:bg-emerald-700">
                <Code className="h-4 w-4 mr-2" /> Gerar Script
              </Button>
            </div>
          </div>
        </ScrollArea>
      ) : (
        // Output view - Code
        <ScrollArea className="h-[calc(100vh-200px)] pr-4">
          <div className="space-y-4 pb-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-600 text-white">
                <Code className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-medium">Script Gerado</h3>
                <p className="text-sm text-muted-foreground">Seu script de quest está pronto para uso</p>
              </div>
            </div>

            <div className="border rounded-md p-4 theme-card overflow-auto max-h-[400px] bg-slate-950">
              <pre className="text-sm font-mono whitespace-pre-wrap text-slate-200">{output}</pre>
            </div>

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setShowOutput(false)}>
                <ArrowLeft className="h-4 w-4 mr-2" /> Voltar ao Editor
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
