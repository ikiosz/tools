"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Sparkles, Settings, Sliders, Copy, FileDown, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { NPC_TYPES } from "@/lib/npc-types"
import { fetchAllSprites, searchSprites, type NpcSpriteInfo } from "@/lib/divine-pride-api"

// Cidades disponíveis
const CITIES = [
  { name: "Prontera", coord: "prontera,155,180,4" },
  { name: "Geffen", coord: "geffen,120,110,4" },
  { name: "Morroc", coord: "morocc,150,100,4" },
  { name: "Payon", coord: "payon,180,105,4" },
  { name: "Alberta", coord: "alberta,120,60,4" },
  { name: "Izlude", coord: "izlude,130,120,4" },
  { name: "Aldebaran", coord: "aldebaran,140,130,4" },
  { name: "Yuno", coord: "yuno,160,170,4" },
  { name: "Comodo", coord: "comodo,200,150,4" },
  { name: "Lutie", coord: "xmas,150,140,4" },
]

// Itens comuns para lojas
const COMMON_ITEMS = [
  { id: "501", name: "Red Potion", price: 50 },
  { id: "502", name: "Orange Potion", price: 100 },
  { id: "503", name: "Yellow Potion", price: 200 },
  { id: "504", name: "White Potion", price: 500 },
  { id: "505", name: "Blue Potion", price: 800 },
  { id: "506", name: "Green Potion", price: 150 },
  { id: "601", name: "Fly Wing", price: 60 },
  { id: "602", name: "Butterfly Wing", price: 300 },
  { id: "609", name: "Warp Portal Scroll", price: 200 },
  { id: "713", name: "Empty Bottle", price: 20 },
]

// Recompensas comuns para quests
const COMMON_REWARDS = [
  { id: "501", name: "Red Potion", amount: "5" },
  { id: "503", name: "Yellow Potion", amount: "3" },
  { id: "504", name: "White Potion", amount: "2" },
  { id: "512", name: "Apple", amount: "10" },
  { id: "513", name: "Banana", amount: "10" },
  { id: "909", name: "Jellopy", amount: "30" },
  { id: "1201", name: "Knife", amount: "1" },
  { id: "1202", name: "Sword", amount: "1" },
  { id: "2301", name: "Cotton Shirt", amount: "1" },
  { id: "7059", name: "Gold", amount: "5" },
]

// Monstros comuns para quests
const COMMON_MONSTERS = [
  { id: "1002", name: "Poring", amount: "10" },
  { id: "1049", name: "Pupa", amount: "15" },
  { id: "1007", name: "Fabre", amount: "20" },
  { id: "1008", name: "Pupa", amount: "15" },
  { id: "1063", name: "Lunatic", amount: "20" },
  { id: "1113", name: "Drops", amount: "15" },
  { id: "1031", name: "Poporing", amount: "10" },
  { id: "1103", name: "Metaller", amount: "5" },
  { id: "1005", name: "Zombie", amount: "15" },
  { id: "1015", name: "Skeleton", amount: "15" },
  { id: "1278", name: "Stainer", amount: "10" },
  { id: "1174", name: "Mummy", amount: "10" },
  { id: "1016", name: "Skeleton Worker", amount: "10" },
  { id: "1041", name: "Wilow", amount: "15" },
  { id: "1042", name: "Elder Wilow", amount: "10" },
  { id: "1035", name: "Hunter Fly", amount: "5" },
  { id: "1056", name: "Mantis", amount: "10" },
  { id: "1057", name: "Flora", amount: "15" },
  { id: "1018", name: "Creamy", amount: "20" },
  { id: "1020", name: "Mandragora", amount: "15" },
  { id: "1026", name: "Goblin", amount: "15" },
  { id: "1034", name: "Coco", amount: "15" },
  { id: "1036", name: "Plankton", amount: "20" },
  { id: "1037", name: "Sword Fish", amount: "10" },
  { id: "1044", name: "Orc Warrior", amount: "10" },
  { id: "1047", name: "Orc Skeleton", amount: "15" },
  { id: "1278", name: "Stainer", amount: "10" },
  { id: "1088", name: "Savage", amount: "10" },
  { id: "1089", name: "Grand Peco", amount: "5" },
  { id: "1109", name: "Deviruchi", amount: "5" },
  { id: "1112", name: "Drake", amount: "3" },
  { id: "1115", name: "Abysmal Knight", amount: "1" },
  { id: "1157", name: "Pharaoh", amount: "1" },
]

// Emoções disponíveis
const EMOTIONS = [
  { id: "e_gasp", name: "Surpresa" },
  { id: "e_what", name: "O quê?" },
  { id: "e_ho", name: "Ho!" },
  { id: "e_lv", name: "Amor" },
  { id: "e_swt", name: "Suor" },
  { id: "e_ic", name: "Gelo" },
  { id: "e_an", name: "Raiva" },
  { id: "e_ag", name: "Angústia" },
  { id: "e_cash", name: "Dinheiro" },
  { id: "e_dots", name: "Reticências" },
  { id: "e_scissors", name: "Tesoura" },
  { id: "e_rock", name: "Pedra" },
  { id: "e_paper", name: "Papel" },
  { id: "e_korea", name: "Coréia" },
  { id: "e_lv2", name: "Amor 2" },
  { id: "e_thx", name: "Obrigado" },
  { id: "e_wah", name: "Wah!" },
  { id: "e_sry", name: "Desculpe" },
  { id: "e_heh", name: "Heh" },
  { id: "e_swt2", name: "Suor 2" },
  { id: "e_hmm", name: "Hmm" },
  { id: "e_no1", name: "Número 1" },
  { id: "e_no", name: "Não" },
  { id: "e_omg", name: "OMG" },
  { id: "e_oh", name: "Oh!" },
  { id: "e_X", name: "X" },
  { id: "e_hlp", name: "Socorro" },
  { id: "e_go", name: "Vai!" },
  { id: "e_sob", name: "Soluço" },
  { id: "e_gg", name: "GG" },
  { id: "e_kis", name: "Beijo" },
  { id: "e_kis2", name: "Beijo 2" },
  { id: "e_pif", name: "Pif" },
  { id: "e_ok", name: "OK" },
]

export function PremiumFeatures() {
  const { toast } = useToast()
  const [isGenerating, setIsGenerating] = useState(false)
  const [prompt, setPrompt] = useState("")
  const [generatedScript, setGeneratedScript] = useState("")
  const [scriptType, setScriptType] = useState("npc")

  // Configurações avançadas
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false)
  const [npcType, setNpcType] = useState("merchant")
  const [npcName, setNpcName] = useState("")
  const [npcSprite, setNpcSprite] = useState("")
  const [customLocation, setCustomLocation] = useState("")
  const [city, setCity] = useState("prontera,155,180,4")
  const [includeTouch, setIncludeTouch] = useState(false)
  const [includeEmotions, setIncludeEmotions] = useState(true)
  const [selectedEmotion, setSelectedEmotion] = useState("e_gasp")
  const [includeRandomEvents, setIncludeRandomEvents] = useState(false)
  const [includeCustomDialogue, setIncludeCustomDialogue] = useState(false)
  const [customDialogue, setCustomDialogue] = useState("")
  const [npcCategory, setNpcCategory] = useState<string>("Comerciantes")
  const [searchTerm, setSearchTerm] = useState("")

  // Configurações específicas para lojas
  const [selectedItems, setSelectedItems] = useState<string[]>(["501", "502", "503"])
  const [searchItemTerm, setSearchItemTerm] = useState("")
  const [filteredItems, setFilteredItems] = useState(COMMON_ITEMS)

  // Configurações específicas para quests
  const [questDifficulty, setQuestDifficulty] = useState("easy")
  const [questReward, setQuestReward] = useState("501")
  const [questRewardAmount, setQuestRewardAmount] = useState("5")
  const [includeTimeLimit, setIncludeTimeLimit] = useState(false)
  const [questMonster, setQuestMonster] = useState("1002")
  const [questMonsterAmount, setQuestMonsterAmount] = useState("10")
  const [searchMonsterTerm, setSearchMonsterTerm] = useState("")
  const [filteredMonsters, setFilteredMonsters] = useState(COMMON_MONSTERS)

  // Estado para sprites da API Divine Pride
  const [availableSprites, setAvailableSprites] = useState<NpcSpriteInfo[]>([])
  const [isLoadingSprites, setIsLoadingSprites] = useState(false)
  const [spriteSearchTerm, setSpriteSearchTerm] = useState("")
  const [filteredSprites, setFilteredSprites] = useState<NpcSpriteInfo[]>([])

  // Carregar sprites da API Divine Pride
  useEffect(() => {
    const loadSprites = async () => {
      setIsLoadingSprites(true)
      try {
        const sprites = await fetchAllSprites()
        setAvailableSprites(sprites)
        setFilteredSprites(sprites.slice(0, 20)) // Mostrar apenas os primeiros 20 por padrão
      } catch (error) {
        console.error("Erro ao carregar sprites:", error)
        toast({
          title: "Erro ao carregar sprites",
          description: "Não foi possível carregar os sprites da API Divine Pride.",
          variant: "destructive",
        })
      } finally {
        setIsLoadingSprites(false)
      }
    }

    loadSprites()
  }, [toast])

  // Filtrar sprites com base no termo de pesquisa
  useEffect(() => {
    const searchSprite = async () => {
      if (!spriteSearchTerm.trim()) {
        setFilteredSprites(availableSprites.slice(0, 20))
        return
      }

      try {
        const results = await searchSprites(spriteSearchTerm)
        setFilteredSprites(results.slice(0, 50)) // Limitar a 50 resultados para performance
      } catch (error) {
        console.error("Erro ao pesquisar sprites:", error)
      }
    }

    const timer = setTimeout(() => {
      searchSprite()
    }, 300)

    return () => clearTimeout(timer)
  }, [spriteSearchTerm, availableSprites])

  // Filtrar itens com base no termo de pesquisa
  useEffect(() => {
    if (!searchItemTerm.trim()) {
      setFilteredItems(COMMON_ITEMS)
      return
    }

    const searchTermLower = searchItemTerm.toLowerCase()
    const filtered = COMMON_ITEMS.filter(
      (item) => item.name.toLowerCase().includes(searchTermLower) || item.id.toLowerCase().includes(searchTermLower),
    )
    setFilteredItems(filtered)
  }, [searchItemTerm])

  // Filtrar monstros com base no termo de pesquisa
  useEffect(() => {
    if (!searchMonsterTerm.trim()) {
      setFilteredMonsters(COMMON_MONSTERS)
      return
    }

    const searchTermLower = searchMonsterTerm.toLowerCase()
    const filtered = COMMON_MONSTERS.filter(
      (monster) =>
        monster.name.toLowerCase().includes(searchTermLower) || monster.id.toLowerCase().includes(searchTermLower),
    )
    setFilteredMonsters(filtered)
  }, [searchMonsterTerm])

  const handleGenerateScript = async () => {
    if (!prompt.trim() && !npcName) {
      toast({
        title: "Informações insuficientes",
        description: "Por favor, descreva o script ou forneça um nome para o NPC.",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setGeneratedScript("")

    try {
      // Simulação de processamento de IA
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // Analisar o prompt para extrair informações relevantes
      const promptLower = prompt.toLowerCase()

      // Determinar o tipo de NPC com base no prompt ou usar o selecionado
      let detectedNpcType = npcType
      if (!showAdvancedSettings) {
        if (
          promptLower.includes("kafra") ||
          promptLower.includes("armazenamento") ||
          promptLower.includes("teleporte")
        ) {
          detectedNpcType = "kafra"
        } else if (promptLower.includes("quest") || promptLower.includes("missão") || promptLower.includes("tarefa")) {
          detectedNpcType = "quest_giver"
        } else if (promptLower.includes("cura") || promptLower.includes("curar") || promptLower.includes("saúde")) {
          detectedNpcType = "healer"
        } else if (
          promptLower.includes("ferreiro") ||
          promptLower.includes("arma") ||
          promptLower.includes("armadura")
        ) {
          detectedNpcType = "blacksmith"
        } else if (
          promptLower.includes("poção") ||
          promptLower.includes("alquimista") ||
          promptLower.includes("elixir")
        ) {
          detectedNpcType = "alchemist"
        } else if (promptLower.includes("guia") || promptLower.includes("mapa") || promptLower.includes("direção")) {
          detectedNpcType = "guide"
        } else if (
          promptLower.includes("guarda") ||
          promptLower.includes("soldado") ||
          promptLower.includes("patrulha")
        ) {
          detectedNpcType = "guard"
        } else if (promptLower.includes("mago") || promptLower.includes("magia") || promptLower.includes("feitiço")) {
          detectedNpcType = "wizard"
        } else if (promptLower.includes("caçador") || promptLower.includes("arco") || promptLower.includes("flecha")) {
          detectedNpcType = "hunter"
        } else if (promptLower.includes("chef") || promptLower.includes("comida") || promptLower.includes("cozinha")) {
          detectedNpcType = "chef"
        } else if (
          promptLower.includes("criança") ||
          promptLower.includes("menino") ||
          promptLower.includes("menina")
        ) {
          detectedNpcType = "child"
        } else if (promptLower.includes("velho") || promptLower.includes("ancião") || promptLower.includes("sábio")) {
          detectedNpcType = "elder"
        } else if (
          promptLower.includes("nobre") ||
          promptLower.includes("rico") ||
          promptLower.includes("aristocrata")
        ) {
          detectedNpcType = "noble"
        } else if (
          promptLower.includes("marinheiro") ||
          promptLower.includes("navio") ||
          promptLower.includes("barco")
        ) {
          detectedNpcType = "sailor"
        } else if (
          promptLower.includes("dança") ||
          promptLower.includes("dançarina") ||
          promptLower.includes("bailarina")
        ) {
          detectedNpcType = "dancer"
        } else if (promptLower.includes("bardo") || promptLower.includes("música") || promptLower.includes("canção")) {
          detectedNpcType = "bard"
        } else if (
          promptLower.includes("monge") ||
          promptLower.includes("templo") ||
          promptLower.includes("meditação")
        ) {
          detectedNpcType = "monk"
        } else if (promptLower.includes("ladino") || promptLower.includes("ladrão") || promptLower.includes("roubo")) {
          detectedNpcType = "rogue"
        } else if (
          promptLower.includes("cavaleiro") ||
          promptLower.includes("honra") ||
          promptLower.includes("espada")
        ) {
          detectedNpcType = "knight"
        } else if (promptLower.includes("acólito") || promptLower.includes("igreja") || promptLower.includes("fé")) {
          detectedNpcType = "acolyte"
        } else if (
          promptLower.includes("assassino") ||
          promptLower.includes("sombra") ||
          promptLower.includes("morte")
        ) {
          detectedNpcType = "assassin"
        } else if (
          promptLower.includes("cigana") ||
          promptLower.includes("fortuna") ||
          promptLower.includes("destino")
        ) {
          detectedNpcType = "gypsy"
        } else if (
          promptLower.includes("sábio") ||
          promptLower.includes("conhecimento") ||
          promptLower.includes("livro")
        ) {
          detectedNpcType = "sage"
        } else if (
          promptLower.includes("noiva") ||
          promptLower.includes("casamento") ||
          promptLower.includes("cerimônia")
        ) {
          detectedNpcType = "wedding"
        } else if (promptLower.includes("natal") || promptLower.includes("presente") || promptLower.includes("noel")) {
          detectedNpcType = "santa"
        } else if (promptLower.includes("culto") || promptLower.includes("trevas") || promptLower.includes("demônio")) {
          detectedNpcType = "evil"
        } else if (promptLower.includes("aposta") || promptLower.includes("sorte") || promptLower.includes("jogo")) {
          detectedNpcType = "gambler"
        }
      }

      // Determinar o nome do NPC
      const actualNpcName = npcName || NPC_TYPES[detectedNpcType as keyof typeof NPC_TYPES].name

      // Determinar o sprite do NPC
      const actualNpcSprite = npcSprite || NPC_TYPES[detectedNpcType as keyof typeof NPC_TYPES].sprite

      // Determinar a localização
      const actualLocation = city === "Personalizado" ? customLocation : city

      // Gerar script com base no tipo selecionado
      let generatedContent = ""

      if (scriptType === "npc") {
        // Selecionar uma saudação aleatória com base no tipo de NPC
        const npcDialogues = NPC_TYPES[detectedNpcType as keyof typeof NPC_TYPES].dialogues
        const greeting =
          includeCustomDialogue && customDialogue
            ? customDialogue
            : npcDialogues[Math.floor(Math.random() * npcDialogues.length)]

        // Construir o script do NPC
        generatedContent = `// Script de NPC gerado por IA avançada
${actualLocation},${actualNpcSprite},0,{
  name: "${actualNpcName}";
  sprite: ${actualNpcSprite};
  ${includeTouch ? 'onTouch: "OnTouch";' : ""}
  {
    mes "[${actualNpcName}]";
    mes "${greeting}";
    ${prompt ? `mes "${prompt}";` : ""}
    ${includeEmotions ? `emotion ${selectedEmotion};` : ""}
    next;
    
    switch(select("Conversar:Informações:Cancelar")) {
      case 1:
        mes "[${actualNpcName}]";
        mes "O que você gostaria de saber?";
        ${
          includeRandomEvents
            ? `
        // Evento aleatório
        if (rand(100) < 20) {
          mes "Ah! Quase me esqueci de mencionar...";
          mes "Há rumores de um tesouro escondido nas proximidades!";
          emotion e_ho;
        }`
            : ""
        }
        next;
        mes "[${actualNpcName}]";
        mes "Espero ter ajudado. Volte sempre!";
        close;
        
      case 2:
        mes "[${actualNpcName}]";
        mes "Sou ${actualNpcName}, um ${NPC_TYPES[detectedNpcType as keyof typeof NPC_TYPES].name}.";
        mes "Estou aqui para ajudar os aventureiros como você.";
        next;
        mes "[${actualNpcName}]";
        mes "Há algo mais que você gostaria de saber?";
        close;
        
      case 3:
        mes "[${actualNpcName}]";
        mes "Até a próxima, aventureiro!";
        close;
    }
    
    ${
      includeTouch
        ? `
OnTouch:
    mes "[${actualNpcName}]";
    mes "Oh! Olá aventureiro!";
    mes "Posso ajudá-lo com algo?";
    close;`
        : ""
    }
  }
}`
      } else if (scriptType === "shop") {
        // Determinar itens para a loja
        const shopItems =
          selectedItems.length > 0
            ? selectedItems
                .map((id) => {
                  const item = COMMON_ITEMS.find((item) => item.id === id)
                  return item ? `${id}:${item.price}` : `${id}:-1`
                })
                .join(",")
            : "501:50,502:100,503:200,504:500"

        // Gerar script de loja
        if (showAdvancedSettings) {
          generatedContent = `// Script de Loja gerado por IA avançada
${actualLocation},${actualNpcSprite},0,{
  name: "${actualNpcName}";
  sprite: ${actualNpcSprite};
  {
    mes "[${actualNpcName}]";
    mes "Bem-vindo à minha loja!";
    mes "Como posso ajudá-lo hoje?";
    ${includeEmotions ? `emotion ${selectedEmotion};` : ""}
    next;
    
    switch(select("Comprar itens:Informações:Cancelar")) {
      case 1:
        mes "[${actualNpcName}]";
        mes "Aqui estão os itens disponíveis:";
        shop "${actualNpcName}'s Shop",${shopItems};
        close;
        
      case 2:
        mes "[${actualNpcName}]";
        mes "Sou ${actualNpcName}, um comerciante local.";
        mes "Vendo os melhores itens da região!";
        close;
        
      case 3:
        mes "[${actualNpcName}]";
        mes "Volte sempre!";
        close;
    }
  }
}`
        } else {
          // Versão simplificada
          generatedContent = `// Script de Loja gerado por IA avançada
${actualLocation},shop\t${actualNpcName}#${actualNpcSprite.split("_").pop() || "npc"}\t${actualNpcSprite.split("_")[0] || "4"},${shopItems}`
        }
      } else if (scriptType === "quest") {
        // Determinar recompensa da quest
        const reward = COMMON_REWARDS.find((r) => r.id === questReward) || COMMON_REWARDS[0]

        // Determinar monstro da quest
        const monster = COMMON_MONSTERS.find((m) => m.id === questMonster) || COMMON_MONSTERS[0]

        // Determinar dificuldade da quest
        let requiredItems = `${monster.id},${questMonsterAmount}`
        let questDescription = `Preciso que você derrote ${questMonsterAmount} ${monster.name} para mim.`

        if (questDifficulty === "medium") {
          const secondMonster = COMMON_MONSTERS[Math.floor(Math.random() * COMMON_MONSTERS.length)]
          requiredItems = `${monster.id},${questMonsterAmount},${secondMonster.id},${Math.floor(Number.parseInt(questMonsterAmount) / 2)}`
          questDescription = `Preciso que você derrote ${questMonsterAmount} ${monster.name} e ${Math.floor(Number.parseInt(questMonsterAmount) / 2)} ${secondMonster.name} para mim.`
        } else if (questDifficulty === "hard") {
          const secondMonster = COMMON_MONSTERS[Math.floor(Math.random() * COMMON_MONSTERS.length)]
          const thirdMonster = COMMON_MONSTERS[Math.floor(Math.random() * COMMON_MONSTERS.length)]
          requiredItems = `${monster.id},${questMonsterAmount},${secondMonster.id},${Math.floor(Number.parseInt(questMonsterAmount) / 2)},${thirdMonster.id},${Math.floor(Number.parseInt(questMonsterAmount) / 3)}`
          questDescription = `Preciso que você derrote ${questMonsterAmount} ${monster.name}, ${Math.floor(Number.parseInt(questMonsterAmount) / 2)} ${secondMonster.name} e ${Math.floor(Number.parseInt(questMonsterAmount) / 3)} ${thirdMonster.name} para mim.`
        }

        // Gerar nome da quest baseado no prompt ou usar padrão
        const questName = prompt ? prompt.replace(/[^a-zA-Z0-9]/g, "_").substring(0, 20) : "hunt_monsters"

        // Gerar script de quest
        generatedContent = `// Script de Quest gerado por IA avançada
${actualLocation},${actualNpcSprite},0,{
  name: "${actualNpcName}";
  sprite: ${actualNpcSprite};
  {
    if (getvar("${questName}_state") == 0 || getvar("${questName}_state") == "") {
      mes "[${actualNpcName}]";
      mes "Olá aventureiro! Preciso da sua ajuda com algo importante.";
      mes "${questDescription}";
      ${includeEmotions ? `emotion ${selectedEmotion};` : ""}
      next;
      
      if (select("Aceitar a missão:Recusar") == 1) {
        setvar "${questName}_state", 1;
        ${includeTimeLimit ? `setvar "${questName}_time", gettimetick(2) + 3600;` : ""}
        mes "[${actualNpcName}]";
        mes "Excelente! Volte quando tiver completado a tarefa.";
        ${includeTimeLimit ? `mes "Você tem uma hora para completar esta tarefa.";` : ""}
        close;
      } else {
        mes "[${actualNpcName}]";
        mes "Tudo bem, talvez outra hora.";
        close;
      }
    } else if (getvar("${questName}_state") == 1) {
      ${
        includeTimeLimit
          ? `
      // Verificar tempo limite
      if (gettimetick(2) > getvar("${questName}_time")) {
        mes "[${actualNpcName}]";
        mes "Você demorou muito para completar a missão!";
        mes "Infelizmente, não posso mais aceitar os itens.";
        setvar "${questName}_state", 0;
        close;
      }`
          : ""
      }
      
      mes "[${actualNpcName}]";
      mes "Conseguiu completar a tarefa que pedi?";
      next;
      
      // Verificar se o jogador matou os monstros necessários
      if (checkquest(${questName}_quest) == 2) {
        mes "[${actualNpcName}]";
        mes "Perfeito! Você completou a tarefa com sucesso.";
        mes "Aqui está sua recompensa como prometido!";
        
        // Dar recompensa
        getitem ${reward.id}, ${questRewardAmount || reward.amount};
        
        // Experiência baseada na dificuldade
        ${questDifficulty === "easy" ? "getexp 500, 100;" : questDifficulty === "medium" ? "getexp 1000, 300;" : "getexp 2000, 800;"}
        
        setvar "${questName}_state", 2;
        close;
      } else {
        mes "[${actualNpcName}]";
        mes "Parece que você ainda não completou a tarefa.";
        mes "Volte quando tiver terminado.";
        close;
      }
    } else {
      mes "[${actualNpcName}]";
      mes "Obrigado pela sua ajuda anterior!";
      mes "Se eu precisar de mais alguma coisa, entrarei em contato.";
      close;
    }
  }
}`
      }

      setGeneratedScript(generatedContent)

      toast({
        title: "Script gerado com sucesso!",
        description: "O assistente de IA avançada gerou um script personalizado baseado nas suas especificações.",
      })
    } catch (error) {
      toast({
        title: "Erro ao gerar script",
        description: "Ocorreu um erro ao tentar gerar o script. Por favor, tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedScript)
    toast({
      title: "Copiado!",
      description: "Script copiado para a área de transferência.",
    })
  }

  const handleRefreshSprites = async () => {
    setIsLoadingSprites(true)
    try {
      const sprites = await fetchAllSprites()
      setAvailableSprites(sprites)
      setFilteredSprites(sprites.slice(0, 20))
      toast({
        title: "Sprites atualizados",
        description: `${sprites.length} sprites carregados com sucesso.`,
      })
    } catch (error) {
      console.error("Erro ao atualizar sprites:", error)
      toast({
        title: "Erro ao atualizar sprites",
        description: "Não foi possível atualizar os sprites. Tente novamente mais tarde.",
        variant: "destructive",
      })
    } finally {
      setIsLoadingSprites(false)
    }
  }

  return (
    <div className="space-y-8">
      <Card className="border-blue-600 bg-slate-800/50">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Sparkles className="h-5 w-5 mr-2 text-blue-500" /> Assistente de IA Avançado para Scripts
          </CardTitle>
          <CardDescription>Use nossa IA avançada para gerar scripts personalizados para seu servidor</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="npc" onValueChange={(value) => setScriptType(value)}>
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="npc">NPC</TabsTrigger>
              <TabsTrigger value="shop">Loja</TabsTrigger>
              <TabsTrigger value="quest">Quest</TabsTrigger>
            </TabsList>

            <TabsContent value="npc" className="space-y-4">
              <div>
                <Label htmlFor="prompt">Descreva o NPC que você deseja</Label>
                <Textarea
                  id="prompt"
                  placeholder="Ex: Crie um NPC kafra que oferece serviços de armazenamento e teleporte"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="h-24"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                  className="flex items-center"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  {showAdvancedSettings ? "Ocultar configurações avançadas" : "Mostrar configurações avançadas"}
                </Button>
              </div>

              {showAdvancedSettings && (
                <div className="space-y-4 border rounded-md p-4 bg-slate-900/50">
                  <h3 className="font-medium flex items-center gap-2">
                    <Sliders className="h-4 w-4" /> Configurações Avançadas
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="npc-type">Tipo de NPC</Label>
                      <Select value={npcType} onValueChange={setNpcType}>
                        <SelectTrigger id="npc-type">
                          <SelectValue placeholder="Selecione o tipo de NPC" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(NPC_TYPES).map(([key, value]) => (
                            <SelectItem key={key} value={key}>
                              {value.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="npc-name">Nome do NPC (opcional)</Label>
                      <Input
                        id="npc-name"
                        value={npcName}
                        onChange={(e) => setNpcName(e.target.value)}
                        placeholder="Deixe em branco para usar o padrão"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="npc-sprite">Sprite do NPC</Label>
                      <div className="flex gap-2">
                        <Input
                          id="npc-sprite"
                          value={npcSprite}
                          onChange={(e) => setNpcSprite(e.target.value)}
                          placeholder="Ex: 4_F_KAFRA1"
                          className="flex-1"
                        />
                        <Button variant="outline" size="sm" onClick={handleRefreshSprites}>
                          Procurar
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">Localização</Label>
                      <Select
                        value={city}
                        onValueChange={(value) => {
                          setCity(value)
                          if (value === "Personalizado") {
                            setCustomLocation("")
                          }
                        }}
                      >
                        <SelectTrigger id="city">
                          <SelectValue placeholder="Selecione a cidade" />
                        </SelectTrigger>
                        <SelectContent>
                          {CITIES.map((city) => (
                            <SelectItem key={city.coord} value={city.coord}>
                              {city.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {city === "Personalizado" && (
                      <div className="space-y-2">
                        <Label htmlFor="custom-location">Localização Personalizada</Label>
                        <Input
                          id="custom-location"
                          value={customLocation}
                          onChange={(e) => setCustomLocation(e.target.value)}
                          placeholder="Ex: prontera,155,180,4"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col space-y-2 mt-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-touch"
                        checked={includeTouch}
                        onCheckedChange={(checked) => setIncludeTouch(!!checked)}
                      />
                      <Label htmlFor="include-touch">Incluir evento OnTouch</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-emotions"
                        checked={includeEmotions}
                        onCheckedChange={(checked) => setIncludeEmotions(!!checked)}
                      />
                      <Label htmlFor="include-emotions">Incluir emoções</Label>
                    </div>

                    {includeEmotions && (
                      <div className="ml-6 space-y-2">
                        <Label htmlFor="emotion-select">Selecione a emoção</Label>
                        <Select value={selectedEmotion} onValueChange={setSelectedEmotion}>
                          <SelectTrigger id="emotion-select">
                            <SelectValue placeholder="Selecione a emoção" />
                          </SelectTrigger>
                          <SelectContent>
                            {EMOTIONS.map((emotion) => (
                              <SelectItem key={emotion.id} value={emotion.id}>
                                {emotion.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-random-events"
                        checked={includeRandomEvents}
                        onCheckedChange={(checked) => setIncludeRandomEvents(!!checked)}
                      />
                      <Label htmlFor="include-random-events">Incluir eventos aleatórios</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-custom-dialogue"
                        checked={includeCustomDialogue}
                        onCheckedChange={(checked) => setIncludeCustomDialogue(!!checked)}
                      />
                      <Label htmlFor="include-custom-dialogue">Usar diálogo personalizado</Label>
                    </div>

                    {includeCustomDialogue && (
                      <div className="ml-6 space-y-2">
                        <Label htmlFor="custom-dialogue">Diálogo personalizado</Label>
                        <Textarea
                          id="custom-dialogue"
                          value={customDialogue}
                          onChange={(e) => setCustomDialogue(e.target.value)}
                          placeholder="Digite o diálogo personalizado do NPC"
                          className="h-20"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="shop" className="space-y-4">
              <div>
                <Label htmlFor="shop-prompt">Descreva a loja que você deseja</Label>
                <Textarea
                  id="shop-prompt"
                  placeholder="Ex: Crie uma loja que vende poções e itens de cura"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="h-24"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                  className="flex items-center"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  {showAdvancedSettings ? "Ocultar configurações avançadas" : "Mostrar configurações avançadas"}
                </Button>
              </div>

              {showAdvancedSettings && (
                <div className="space-y-4 border rounded-md p-4 bg-slate-900/50">
                  <h3 className="font-medium flex items-center gap-2">
                    <Sliders className="h-4 w-4" /> Configurações Avançadas
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="npc-name">Nome do NPC</Label>
                      <Input
                        id="npc-name"
                        value={npcName}
                        onChange={(e) => setNpcName(e.target.value)}
                        placeholder="Ex: Vendedor de Poções"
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

                    <div className="space-y-2">
                      <Label htmlFor="city">Localização</Label>
                      <Select
                        value={city}
                        onValueChange={(value) => {
                          setCity(value)
                          if (value === "Personalizado") {
                            setCustomLocation("")
                          }
                        }}
                      >
                        <SelectTrigger id="city">
                          <SelectValue placeholder="Selecione a cidade" />
                        </SelectTrigger>
                        <SelectContent>
                          {CITIES.map((city) => (
                            <SelectItem key={city.coord} value={city.coord}>
                              {city.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {city === "Personalizado" && (
                      <div className="space-y-2">
                        <Label htmlFor="custom-location">Localização Personalizada</Label>
                        <Input
                          id="custom-location"
                          value={customLocation}
                          onChange={(e) => setCustomLocation(e.target.value)}
                          placeholder="Ex: prontera,155,180,4"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 mt-4">
                    <Label>Itens para venda</Label>
                    <div className="space-y-2">
                      <Input
                        placeholder="Pesquisar itens..."
                        value={searchItemTerm}
                        onChange={(e) => setSearchItemTerm(e.target.value)}
                      />
                      <div className="h-48 overflow-y-auto border rounded-md p-2">
                        {filteredItems.map((item) => (
                          <div key={item.id} className="flex items-center space-x-2 py-1">
                            <Checkbox
                              id={`item-${item.id}`}
                              checked={selectedItems.includes(item.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedItems([...selectedItems, item.id])
                                } else {
                                  setSelectedItems(selectedItems.filter((id) => id !== item.id))
                                }
                              }}
                            />
                            <Label htmlFor={`item-${item.id}`} className="flex-1">
                              {item.name} ({item.id}) - {item.price} z
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="quest" className="space-y-4">
              <div>
                <Label htmlFor="quest-prompt">Descreva a quest que você deseja</Label>
                <Textarea
                  id="quest-prompt"
                  placeholder="Ex: Crie uma quest para coletar itens de monstros"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="h-24"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                  className="flex items-center"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  {showAdvancedSettings ? "Ocultar configurações avançadas" : "Mostrar configurações avançadas"}
                </Button>
              </div>

              {showAdvancedSettings && (
                <div className="space-y-4 border rounded-md p-4 bg-slate-900/50">
                  <h3 className="font-medium flex items-center gap-2">
                    <Sliders className="h-4 w-4" /> Configurações Avançadas
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="npc-name">Nome do NPC</Label>
                      <Input
                        id="npc-name"
                        value={npcName}
                        onChange={(e) => setNpcName(e.target.value)}
                        placeholder="Ex: Aventureiro"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="npc-sprite">Sprite do NPC</Label>
                      <Input
                        id="npc-sprite"
                        value={npcSprite}
                        onChange={(e) => setNpcSprite(e.target.value)}
                        placeholder="Ex: 4_M_BARDSINGER"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">Localização</Label>
                      <Select
                        value={city}
                        onValueChange={(value) => {
                          setCity(value)
                          if (value === "Personalizado") {
                            setCustomLocation("")
                          }
                        }}
                      >
                        <SelectTrigger id="city">
                          <SelectValue placeholder="Selecione a cidade" />
                        </SelectTrigger>
                        <SelectContent>
                          {CITIES.map((city) => (
                            <SelectItem key={city.coord} value={city.coord}>
                              {city.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="quest-difficulty">Dificuldade da Quest</Label>
                      <Select value={questDifficulty} onValueChange={setQuestDifficulty}>
                        <SelectTrigger id="quest-difficulty">
                          <SelectValue placeholder="Selecione a dificuldade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Fácil</SelectItem>
                          <SelectItem value="medium">Média</SelectItem>
                          <SelectItem value="hard">Difícil</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Monstro para derrotar</Label>
                      <div className="flex gap-2">
                        <Select value={questMonster} onValueChange={setQuestMonster}>
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Selecione o monstro" />
                          </SelectTrigger>
                          <SelectContent>
                            {filteredMonsters.map((monster) => (
                              <SelectItem key={monster.id} value={monster.id}>
                                {monster.name} ({monster.id})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          type="number"
                          value={questMonsterAmount}
                          onChange={(e) => setQuestMonsterAmount(e.target.value)}
                          className="w-20"
                          min="1"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Recompensa</Label>
                      <div className="flex gap-2">
                        <Select value={questReward} onValueChange={setQuestReward}>
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Selecione a recompensa" />
                          </SelectTrigger>
                          <SelectContent>
                            {COMMON_REWARDS.map((reward) => (
                              <SelectItem key={reward.id} value={reward.id}>
                                {reward.name} ({reward.id})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          type="number"
                          value={questRewardAmount}
                          onChange={(e) => setQuestRewardAmount(e.target.value)}
                          className="w-20"
                          min="1"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 mt-4">
                    <Checkbox
                      id="include-time-limit"
                      checked={includeTimeLimit}
                      onCheckedChange={(checked) => setIncludeTimeLimit(!!checked)}
                    />
                    <Label htmlFor="include-time-limit">Incluir limite de tempo (1 hora)</Label>
                  </div>
                </div>
              )}
            </TabsContent>

            <div className="flex justify-center mt-6">
              <Button onClick={handleGenerateScript} disabled={isGenerating} className="w-full max-w-md">
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Gerando script...
                  </>
                ) : (
                  "Gerar Script com IA"
                )}
              </Button>
            </div>

            {generatedScript && (
              <div className="mt-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Script Gerado</h3>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={copyToClipboard}>
                      <Copy className="h-4 w-4 mr-2" /> Copiar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const element = document.createElement("a")
                        const file = new Blob([generatedScript], { type: "text/plain" })
                        element.href = URL.createObjectURL(file)
                        element.download = `script_${new Date().getTime()}.txt`
                        document.body.appendChild(element)
                        element.click()
                        document.body.removeChild(element)
                      }}
                    >
                      <FileDown className="h-4 w-4 mr-2" /> Baixar
                    </Button>
                  </div>
                </div>
                <Textarea value={generatedScript} readOnly className="h-64 font-mono text-sm" />
              </div>
            )}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
