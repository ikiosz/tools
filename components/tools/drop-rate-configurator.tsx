"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { Download, Copy, Upload, Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const DropRateConfigurator = () => {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("basic")
  const [config, setConfig] = useState({
    // Configurações básicas
    item_auto_get: false,
    flooritem_lifetime: 60000,
    item_first_get_time: 3000,
    item_second_get_time: 1000,
    item_third_get_time: 1000,
    mvp_item_first_get_time: 10000,
    mvp_item_second_get_time: 10000,
    mvp_item_third_get_time: 2000,

    // Taxas de drop
    item_rate_common: 100,
    item_rate_common_boss: 100,
    item_rate_common_mvp: 100,
    item_drop_common_min: 1,
    item_drop_common_max: 10000,

    item_rate_heal: 100,
    item_rate_heal_boss: 100,
    item_rate_heal_mvp: 100,
    item_drop_heal_min: 1,
    item_drop_heal_max: 10000,

    item_rate_use: 100,
    item_rate_use_boss: 100,
    item_rate_use_mvp: 100,
    item_drop_use_min: 1,
    item_drop_use_max: 10000,

    item_rate_equip: 100,
    item_rate_equip_boss: 100,
    item_rate_equip_mvp: 100,
    item_drop_equip_min: 1,
    item_drop_equip_max: 10000,

    item_rate_card: 100,
    item_rate_card_boss: 100,
    item_rate_card_mvp: 100,
    item_drop_card_min: 1,
    item_drop_card_max: 10000,

    item_rate_mvp: 100,
    item_drop_mvp_min: 1,
    item_drop_mvp_max: 10000,
    item_drop_mvp_mode: 0,

    // Configurações avançadas
    item_rate_adddrop: 100,
    item_drop_add_min: 1,
    item_drop_add_max: 10000,

    item_rate_treasure: 100,
    item_drop_treasure_min: 1,
    item_drop_treasure_max: 10000,

    item_logarithmic_drops: false,
    drop_rate0item: false,
    drop_rateincrease: false,
    drops_by_luk: 0,
    drops_by_luk2: 0,
    alchemist_summon_reward: 1,
    rare_drop_announce: 0,
    autoloot_adjust: 0,
    mercenary_autoloot: false,
    mer_idle_no_share: false,
    idletime_mer_option: 31,
    drop_rate_cap: 9000,
    drop_rate_cap_vip: 9000,
    rndopt_drop_pillar: true,
  })

  const [outputConfig, setOutputConfig] = useState("")

  useEffect(() => {
    generateConfig()
  }, [config])

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const content = event.target.result
        const newConfig = parseConfigFile(content)
        setConfig(newConfig)
        toast({
          title: "Configuração importada",
          description: "O arquivo de configuração foi importado com sucesso.",
        })
      } catch (error) {
        toast({
          title: "Erro ao importar",
          description: "Não foi possível processar o arquivo. Verifique se é um arquivo de configuração válido.",
          variant: "destructive",
        })
      }
    }
    reader.readAsText(file)
  }

  const parseConfigFile = (content) => {
    const newConfig = { ...config }
    const lines = content.split("\n")

    lines.forEach((line) => {
      // Ignora comentários e linhas vazias
      if (line.trim().startsWith("//") || line.trim() === "") return

      // Procura por configurações no formato "key: value"
      const match = line.match(/^([a-zA-Z0-9_]+):\s*(.+)$/)
      if (match) {
        const [, key, value] = match

        if (key in newConfig) {
          // Converte o valor para o tipo apropriado
          if (typeof newConfig[key] === "boolean") {
            const normalized = value.trim().toLowerCase()
            newConfig[key] =
              normalized === "yes" || normalized === "1" || normalized === "true" || normalized === "on"
          } else if (typeof newConfig[key] === "number") {
            const trimmed = value.trim()
            const radix = trimmed.toLowerCase().startsWith("0x") ? 16 : 10
            const parsed = Number.parseInt(trimmed, radix)
            newConfig[key] = Number.isNaN(parsed) ? newConfig[key] : parsed
          }
        }
      }
    })

    return newConfig
  }

  const generateConfig = () => {
    let configText = "//--------------------------------------------------------------\n"
    configText += "// Configuração de Taxas de Drop\n"
    configText += "// Gerado pelo Configurador de Taxas de Drop\n"
    configText += "//--------------------------------------------------------------\n"
    configText += "// Nota 1: Valor é um interruptor de configuração (on/off, yes/no ou 1/0)\n"
    configText += "// Nota 2: Valor está em porcentagens (100 significa 100%)\n"
    configText += "//--------------------------------------------------------------\n\n"

    // Configurações básicas
    configText += "// Se um item for dropado, ele vai direto para o inventário do usuário? (Nota 1)\n"
    configText += `item_auto_get: ${config.item_auto_get ? "yes" : "no"}\n\n`

    configText += "// Quanto tempo leva para um item desaparecer do chão depois de ser dropado? (em milissegundos)\n"
    configText += `flooritem_lifetime: ${config.flooritem_lifetime}\n\n`

    configText +=
      "// Tempo de prioridade durante o qual apenas a pessoa que causou mais dano ao monstro pode pegar o item? (em milissegundos)\n"
    configText += `item_first_get_time: ${config.item_first_get_time}\n\n`

    configText +=
      "// Tempo de prioridade durante o qual apenas a primeira e segunda pessoa que causaram mais dano ao monstro podem pegar o item? (em milissegundos)\n"
    configText += `item_second_get_time: ${config.item_second_get_time}\n\n`

    configText +=
      "// Tempo de prioridade durante o qual apenas a primeira, segunda e terceira pessoa que causaram mais dano ao monstro podem pegar o item? (em milissegundos)\n"
    configText += `item_third_get_time: ${config.item_third_get_time}\n\n`

    configText +=
      "// Tempo de prioridade para aplicar aos itens de recompensa MVP quando o Jogador Mais Valioso não pode pegar o item e ele cai no chão? (em milissegundos)\n"
    configText += `mvp_item_first_get_time: ${config.mvp_item_first_get_time}\n\n`

    configText +=
      "// Tempo de prioridade para o primeiro e segundo MVP para que possam pegar o item? (em milissegundos)\n"
    configText += `mvp_item_second_get_time: ${config.mvp_item_second_get_time}\n\n`

    configText +=
      "// Tempo de prioridade para o primeiro, segundo e terceiro MVP para que possam pegar o item? (em milissegundos)\n"
    configText += `mvp_item_third_get_time: ${config.mvp_item_third_get_time}\n\n`

    // Taxas de drop
    configText += "// Taxas de drop de itens (Nota 2)\n\n"

    configText += "// A taxa em que os itens comuns são dropados (Itens que estão na aba ETC, exceto cartas)\n"
    configText += `item_rate_common: ${config.item_rate_common}\n`
    configText += `item_rate_common_boss: ${config.item_rate_common_boss}\n`
    configText += `item_rate_common_mvp: ${config.item_rate_common_mvp}\n`
    configText += `item_drop_common_min: ${config.item_drop_common_min}\n`
    configText += `item_drop_common_max: ${config.item_drop_common_max}\n\n`

    configText += "// A taxa em que itens de cura são dropados (itens que restauram HP ou SP)\n"
    configText += `item_rate_heal: ${config.item_rate_heal}\n`
    configText += `item_rate_heal_boss: ${config.item_rate_heal_boss}\n`
    configText += `item_rate_heal_mvp: ${config.item_rate_heal_mvp}\n`
    configText += `item_drop_heal_min: ${config.item_drop_heal_min}\n`
    configText += `item_drop_heal_max: ${config.item_drop_heal_max}\n\n`

    configText += "// A taxa em que itens utilizáveis (na aba de itens) que não sejam itens de cura são dropados.\n"
    configText += `item_rate_use: ${config.item_rate_use}\n`
    configText += `item_rate_use_boss: ${config.item_rate_use_boss}\n`
    configText += `item_rate_use_mvp: ${config.item_rate_use_mvp}\n`
    configText += `item_drop_use_min: ${config.item_drop_use_min}\n`
    configText += `item_drop_use_max: ${config.item_drop_use_max}\n\n`

    configText += "// A taxa em que equipamentos são dropados.\n"
    configText += `item_rate_equip: ${config.item_rate_equip}\n`
    configText += `item_rate_equip_boss: ${config.item_rate_equip_boss}\n`
    configText += `item_rate_equip_mvp: ${config.item_rate_equip_mvp}\n`
    configText += `item_drop_equip_min: ${config.item_drop_equip_min}\n`
    configText += `item_drop_equip_max: ${config.item_drop_equip_max}\n\n`

    configText += "// A taxa em que cartas são dropadas\n"
    configText += `item_rate_card: ${config.item_rate_card}\n`
    configText += `item_rate_card_boss: ${config.item_rate_card_boss}\n`
    configText += `item_rate_card_mvp: ${config.item_rate_card_mvp}\n`
    configText += `item_drop_card_min: ${config.item_drop_card_min}\n`
    configText += `item_drop_card_max: ${config.item_drop_card_max}\n\n`

    configText += "// O ajuste de taxa para os itens MVP que o MVP recebe diretamente em seu inventário\n"
    configText += `item_rate_mvp: ${config.item_rate_mvp}\n`
    configText += `item_drop_mvp_min: ${config.item_drop_mvp_min}\n`
    configText += `item_drop_mvp_max: ${config.item_drop_mvp_max}\n`
    configText += `item_drop_mvp_mode: ${config.item_drop_mvp_mode}\n\n`

    // Configurações avançadas
    configText += "// O ajuste de taxa para drops de itens concedidos por equipamentos.\n"
    configText += `item_rate_adddrop: ${config.item_rate_adddrop}\n`
    configText += `item_drop_add_min: ${config.item_drop_add_min}\n`
    configText += `item_drop_add_max: ${config.item_drop_add_max}\n\n`

    configText += "// O ajuste de taxa para itens dentro de grupos de itens concedidos por equipamentos.\n"
    configText += `item_group_rate: ${config.item_rate_adddrop}\n`
    configText += `item_group_drop_min: ${config.item_drop_add_min}\n`
    configText += `item_group_drop_max: ${config.item_drop_add_max}\n\n`

    configText += "// Ajuste de taxa para drops de Baús do Tesouro (estes substituem todos os outros modificadores)\n"
    configText += `item_rate_treasure: ${config.item_rate_treasure}\n`
    configText += `item_drop_treasure_min: ${config.item_drop_treasure_min}\n`
    configText += `item_drop_treasure_max: ${config.item_drop_treasure_max}\n\n`

    configText += "// Usar drops logarítmicos? (Nota 1)\n"
    configText += `item_logarithmic_drops: ${config.item_logarithmic_drops ? "yes" : "no"}\n\n`

    configText += "// A taxa de drop do monstro pode se tornar 0? (Nota 1)\n"
    configText += `drop_rate0item: ${config.drop_rate0item ? "yes" : "no"}\n\n`

    configText += "// Aumentar a taxa de drop de itens +0.01%? (Nota 1)\n"
    configText += `drop_rateincrease: ${config.drop_rateincrease ? "yes" : "no"}\n\n`

    configText += "// Faz com que seu valor de LUK afete as taxas de drop em uma base absoluta.\n"
    configText += `drops_by_luk: ${config.drops_by_luk}\n\n`

    configText += "// Faz com que seu valor de LUK afete as taxas de drop em uma base relativa.\n"
    configText += `drops_by_luk2: ${config.drops_by_luk2}\n\n`

    configText += "// Se Marine Spheres e Floras invocados por Alquimistas dropam itens?\n"
    configText += `alchemist_summon_reward: ${config.alchemist_summon_reward}\n\n`

    configText += "// Fazer broadcast ** Jogador1 ganhou Carta Pupa de Pupa (chance 0.01%) ***\n"
    configText += `rare_drop_announce: ${config.rare_drop_announce}\n\n`

    configText += "// O autoloot leva em conta bônus e penalidades do jogador? (Nota 1)\n"
    configText += `autoloot_adjust: ${config.autoloot_adjust}\n\n`

    configText += "// O autoloot funciona quando um monstro é morto apenas por um mercenário?\n"
    configText += `mercenary_autoloot: ${config.mercenary_autoloot ? "yes" : "no"}\n\n`

    configText += "// Obter itens de um mercenário é desativado quando o mestre está ocioso?\n"
    configText += `mer_idle_no_share: ${config.mer_idle_no_share ? "yes" : "no"}\n\n`

    configText += "// Como o servidor deve medir o tempo ocioso do mestre do mercenário? (Nota 3)\n"
    configText += `idletime_mer_option: 0x${config.idletime_mer_option.toString(16).toUpperCase()}\n\n`

    configText +=
      "// Se a taxa de drop estava abaixo dessa quantidade e o bônus é aplicado a ela, o bônus não pode fazer com que exceda essa quantidade.\n"
    configText += `drop_rate_cap: ${config.drop_rate_cap}\n`
    configText += `drop_rate_cap_vip: ${config.drop_rate_cap_vip}\n\n`

    configText +=
      "// Exibe um efeito de pilar colorido para itens dropados por monstros que contêm opções aleatórias.\n"
    configText += `rndopt_drop_pillar: ${config.rndopt_drop_pillar ? "on" : "off"}\n`

    setOutputConfig(configText)
  }

  const handleCopyConfig = () => {
    navigator.clipboard.writeText(outputConfig)
    toast({
      title: "Configuração copiada",
      description: "A configuração foi copiada para a área de transferência.",
    })
  }

  const handleDownloadConfig = () => {
    const blob = new Blob([outputConfig], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "drops.conf"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Configuração baixada",
      description: "O arquivo de configuração foi baixado com sucesso.",
    })
  }

  const handleSliderChange = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value[0] }))
  }

  const handleSwitchChange = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }))
  }

  const handleInputChange = (key, value) => {
    let parsedValue = Number.parseInt(value, 10)
    if (isNaN(parsedValue)) parsedValue = 0
    setConfig((prev) => ({ ...prev, [key]: parsedValue }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => document.getElementById("import-config").click()}>
            <Upload className="mr-2 h-4 w-4" />
            Importar
          </Button>
          <input id="import-config" type="file" accept=".conf,.txt" className="hidden" onChange={handleImport} />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleCopyConfig}>
            <Copy className="mr-2 h-4 w-4" />
            Copiar
          </Button>
          <Button variant="default" onClick={handleDownloadConfig}>
            <Download className="mr-2 h-4 w-4" />
            Baixar
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-3 mb-4">
          <TabsTrigger value="basic">Configurações Básicas</TabsTrigger>
          <TabsTrigger value="rates">Taxas de Drop</TabsTrigger>
          <TabsTrigger value="advanced">Configurações Avançadas</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <div className="h-[calc(100vh-250px)] overflow-y-auto pr-2">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="item_auto_get">Auto-coletar itens</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-4 w-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Se ativado, os itens vão direto para o inventário do jogador</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Switch
                        id="item_auto_get"
                        checked={config.item_auto_get}
                        onCheckedChange={(value) => handleSwitchChange("item_auto_get", value)}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label>Tempo de vida do item no chão (ms)</Label>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[config.flooritem_lifetime]}
                        min={1000}
                        max={300000}
                        step={1000}
                        onValueChange={(value) => handleSliderChange("flooritem_lifetime", value)}
                        className="flex-1"
                      />
                      <Input
                        type="number"
                        value={config.flooritem_lifetime}
                        onChange={(e) => handleInputChange("flooritem_lifetime", e.target.value)}
                        className="w-24"
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label>Tempo de prioridade para coleta de itens (ms)</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Primeira prioridade (maior dano)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_first_get_time]}
                          min={0}
                          max={10000}
                          step={100}
                          onValueChange={(value) => handleSliderChange("item_first_get_time", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_first_get_time}
                          onChange={(e) => handleInputChange("item_first_get_time", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Segunda prioridade (segundo maior dano)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_second_get_time]}
                          min={0}
                          max={10000}
                          step={100}
                          onValueChange={(value) => handleSliderChange("item_second_get_time", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_second_get_time}
                          onChange={(e) => handleInputChange("item_second_get_time", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Terceira prioridade (terceiro maior dano)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_third_get_time]}
                          min={0}
                          max={10000}
                          step={100}
                          onValueChange={(value) => handleSliderChange("item_third_get_time", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_third_get_time}
                          onChange={(e) => handleInputChange("item_third_get_time", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label>Tempo de prioridade para coleta de itens MVP (ms)</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Primeira prioridade (MVP)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.mvp_item_first_get_time]}
                          min={0}
                          max={30000}
                          step={1000}
                          onValueChange={(value) => handleSliderChange("mvp_item_first_get_time", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.mvp_item_first_get_time}
                          onChange={(e) => handleInputChange("mvp_item_first_get_time", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Segunda prioridade (segundo MVP)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.mvp_item_second_get_time]}
                          min={0}
                          max={30000}
                          step={1000}
                          onValueChange={(value) => handleSliderChange("mvp_item_second_get_time", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.mvp_item_second_get_time}
                          onChange={(e) => handleInputChange("mvp_item_second_get_time", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Terceira prioridade (terceiro MVP)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.mvp_item_third_get_time]}
                          min={0}
                          max={30000}
                          step={1000}
                          onValueChange={(value) => handleSliderChange("mvp_item_third_get_time", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.mvp_item_third_get_time}
                          onChange={(e) => handleInputChange("mvp_item_third_get_time", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="rates" className="space-y-4">
          <div className="h-[calc(100vh-250px)] overflow-y-auto pr-2">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Itens Comuns (ETC)</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para monstros normais (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_common]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_common", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_common}
                          onChange={(e) => handleInputChange("item_rate_common", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para monstros boss (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_common_boss]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_common_boss", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_common_boss}
                          onChange={(e) => handleInputChange("item_rate_common_boss", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para MVPs (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_common_mvp]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_common_mvp", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_common_mvp}
                          onChange={(e) => handleInputChange("item_rate_common_mvp", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Valor mínimo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_common_min}
                          onChange={(e) => handleInputChange("item_drop_common_min", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Valor máximo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_common_max}
                          onChange={(e) => handleInputChange("item_drop_common_max", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Itens de Cura</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para monstros normais (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_heal]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_heal", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_heal}
                          onChange={(e) => handleInputChange("item_rate_heal", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para monstros boss (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_heal_boss]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_heal_boss", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_heal_boss}
                          onChange={(e) => handleInputChange("item_rate_heal_boss", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para MVPs (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_heal_mvp]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_heal_mvp", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_heal_mvp}
                          onChange={(e) => handleInputChange("item_rate_heal_mvp", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Valor mínimo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_heal_min}
                          onChange={(e) => handleInputChange("item_drop_heal_min", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Valor máximo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_heal_max}
                          onChange={(e) => handleInputChange("item_drop_heal_max", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Itens Utilizáveis</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para monstros normais (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_use]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_use", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_use}
                          onChange={(e) => handleInputChange("item_rate_use", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para monstros boss (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_use_boss]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_use_boss", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_use_boss}
                          onChange={(e) => handleInputChange("item_rate_use_boss", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para MVPs (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_use_mvp]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_use_mvp", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_use_mvp}
                          onChange={(e) => handleInputChange("item_rate_use_mvp", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Valor mínimo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_use_min}
                          onChange={(e) => handleInputChange("item_drop_use_min", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Valor máximo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_use_max}
                          onChange={(e) => handleInputChange("item_drop_use_max", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Equipamentos</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para monstros normais (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_equip]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_equip", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_equip}
                          onChange={(e) => handleInputChange("item_rate_equip", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para monstros boss (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_equip_boss]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_equip_boss", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_equip_boss}
                          onChange={(e) => handleInputChange("item_rate_equip_boss", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para MVPs (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_equip_mvp]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_equip_mvp", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_equip_mvp}
                          onChange={(e) => handleInputChange("item_rate_equip_mvp", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Valor mínimo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_equip_min}
                          onChange={(e) => handleInputChange("item_drop_equip_min", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Valor máximo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_equip_max}
                          onChange={(e) => handleInputChange("item_drop_equip_max", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Cartas</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para monstros normais (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_card]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_card", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_card}
                          onChange={(e) => handleInputChange("item_rate_card", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para monstros boss (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_card_boss]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_card_boss", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_card_boss}
                          onChange={(e) => handleInputChange("item_rate_card_boss", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para MVPs (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_card_mvp]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_card_mvp", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_card_mvp}
                          onChange={(e) => handleInputChange("item_rate_card_mvp", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Valor mínimo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_card_min}
                          onChange={(e) => handleInputChange("item_drop_card_min", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Valor máximo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_card_max}
                          onChange={(e) => handleInputChange("item_drop_card_max", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Itens MVP</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para itens MVP (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_mvp]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_mvp", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_mvp}
                          onChange={(e) => handleInputChange("item_rate_mvp", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Valor mínimo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_mvp_min}
                          onChange={(e) => handleInputChange("item_drop_mvp_min", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Valor máximo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_mvp_max}
                          onChange={(e) => handleInputChange("item_drop_mvp_max", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Modo de drop MVP</Label>
                      <select
                        value={config.item_drop_mvp_mode}
                        onChange={(e) => handleInputChange("item_drop_mvp_mode", e.target.value)}
                        className="w-full p-2 border rounded-md"
                      >
                        <option value={0}>0 - Ordem oficial</option>
                        <option value={1}>1 - Ordem aleatória</option>
                        <option value={2}>2 - Todos os itens</option>
                      </select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          <div className="h-[calc(100vh-250px)] overflow-y-auto pr-2">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Drops Especiais</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para drops de equipamentos (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_adddrop]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_adddrop", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_adddrop}
                          onChange={(e) => handleInputChange("item_rate_adddrop", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Valor mínimo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_add_min}
                          onChange={(e) => handleInputChange("item_drop_add_min", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Valor máximo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_add_max}
                          onChange={(e) => handleInputChange("item_drop_add_max", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Baús do Tesouro</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Taxa para baús do tesouro (%)</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.item_rate_treasure]}
                          min={0}
                          max={1000}
                          step={10}
                          onValueChange={(value) => handleSliderChange("item_rate_treasure", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.item_rate_treasure}
                          onChange={(e) => handleInputChange("item_rate_treasure", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Valor mínimo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_treasure_min}
                          onChange={(e) => handleInputChange("item_drop_treasure_min", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Valor máximo</Label>
                        <Input
                          type="number"
                          value={config.item_drop_treasure_max}
                          onChange={(e) => handleInputChange("item_drop_treasure_max", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Configurações Especiais</Label>

                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="item_logarithmic_drops">Drops logarítmicos</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-4 w-4 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-sm">
                                <p>Drops logarítmicos escalam as taxas de drop de forma não-linear</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <Switch
                          id="item_logarithmic_drops"
                          checked={config.item_logarithmic_drops}
                          onCheckedChange={(value) => handleSwitchChange("item_logarithmic_drops", value)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="drop_rate0item">Permitir taxa de drop zero</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-4 w-4 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Se a taxa de drop do monstro pode se tornar 0%</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <Switch
                          id="drop_rate0item"
                          checked={config.drop_rate0item}
                          onCheckedChange={(value) => handleSwitchChange("drop_rate0item", value)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="drop_rateincrease">Aumentar taxa de drop +0.01%</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-4 w-4 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Aumenta todas as taxas de drop em +0.01%</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <Switch
                          id="drop_rateincrease"
                          checked={config.drop_rateincrease}
                          onCheckedChange={(value) => handleSwitchChange("drop_rateincrease", value)}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Influência de LUK</Label>

                    <div className="space-y-2">
                      <div className="text-sm">Influência absoluta de LUK</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.drops_by_luk]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={(value) => handleSliderChange("drops_by_luk", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.drops_by_luk}
                          onChange={(e) => handleInputChange("drops_by_luk", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">Influência relativa de LUK</div>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.drops_by_luk2]}
                          min={0}
                          max={100}
                          step={1}
                          onValueChange={(value) => handleSliderChange("drops_by_luk2", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.drops_by_luk2}
                          onChange={(e) => handleInputChange("drops_by_luk2", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Outras Configurações</Label>

                    <div className="space-y-2">
                      <Label>Drops de invocações de Alquimista</Label>
                      <select
                        value={config.alchemist_summon_reward}
                        onChange={(e) => handleInputChange("alchemist_summon_reward", e.target.value)}
                        className="w-full p-2 border rounded-md"
                      >
                        <option value={0}>0 - Nada dropa</option>
                        <option value={1}>1 - Apenas Marine Spheres dropam itens</option>
                        <option value={2}>2 - Todas as invocações dropam itens</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label>Anúncio de drops raros (0.01% ~ 100%)</Label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.rare_drop_announce]}
                          min={0}
                          max={10000}
                          step={100}
                          onValueChange={(value) => handleSliderChange("rare_drop_announce", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.rare_drop_announce}
                          onChange={(e) => handleInputChange("rare_drop_announce", e.target.value)}
                          className="w-24"
                        />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        0 = não mostrar anúncios
                        <br />1 = mostrar para itens com 0.01% de chance
                        <br />
                        10000 = mostrar para todos os itens
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="autoloot_adjust">Autoloot considera bônus</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-4 w-4 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Se o autoloot leva em conta bônus e penalidades do jogador</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <Switch
                          id="autoloot_adjust"
                          checked={config.autoloot_adjust === 1}
                          onCheckedChange={(value) => handleSwitchChange("autoloot_adjust", value ? 1 : 0)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="mercenary_autoloot">Autoloot para mercenários</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-4 w-4 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Se o autoloot funciona quando um monstro é morto apenas por um mercenário</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <Switch
                          id="mercenary_autoloot"
                          checked={config.mercenary_autoloot}
                          onCheckedChange={(value) => handleSwitchChange("mercenary_autoloot", value)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="mer_idle_no_share">Desativar drops para mestre ocioso</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-4 w-4 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Desativa obtenção de itens de um mercenário quando o mestre está ocioso</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <Switch
                          id="mer_idle_no_share"
                          checked={config.mer_idle_no_share}
                          onCheckedChange={(value) => handleSwitchChange("mer_idle_no_share", value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Limite de taxa de drop</Label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.drop_rate_cap]}
                          min={0}
                          max={10000}
                          step={100}
                          onValueChange={(value) => handleSliderChange("drop_rate_cap", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.drop_rate_cap}
                          onChange={(e) => handleInputChange("drop_rate_cap", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Limite de taxa de drop para VIP</Label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[config.drop_rate_cap_vip]}
                          min={0}
                          max={10000}
                          step={100}
                          onValueChange={(value) => handleSliderChange("drop_rate_cap_vip", value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          value={config.drop_rate_cap_vip}
                          onChange={(e) => handleInputChange("drop_rate_cap_vip", e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="rndopt_drop_pillar">Efeito de pilar para itens com opções</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-4 w-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Exibe um efeito de pilar colorido para itens com opções aleatórias</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Switch
                        id="rndopt_drop_pillar"
                        checked={config.rndopt_drop_pillar}
                        onCheckedChange={(value) => handleSwitchChange("rndopt_drop_pillar", value)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default DropRateConfigurator
