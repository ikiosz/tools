"use client"

import { downloadText, writeScalar } from "@/lib/translate-client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Copy, FileDown } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { ScrollArea } from "@/components/ui/scroll-area"

// Constantes de SubType do rAthena (sem o prefixo W_ / AMMO_ / CARD_)
const SUBTYPES: Record<string, { value: string; label: string }[]> = {
  Weapon: [
    ["Dagger", "Adaga"], ["1hSword", "Espada de 1 mão"], ["2hSword", "Espada de 2 mãos"], ["1hSpear", "Lança de 1 mão"],
    ["2hSpear", "Lança de 2 mãos"], ["1hAxe", "Machado de 1 mão"], ["2hAxe", "Machado de 2 mãos"], ["Mace", "Maça"],
    ["2hMace", "Maça de 2 mãos"], ["Staff", "Cajado"], ["2hStaff", "Cajado de 2 mãos"], ["Bow", "Arco"],
    ["Knuckle", "Soqueira"], ["Musical", "Instrumento"], ["Whip", "Chicote"], ["Book", "Livro"], ["Katar", "Katar"],
    ["Revolver", "Revólver"], ["Rifle", "Rifle"], ["Gatling", "Gatling"], ["Shotgun", "Espingarda"],
    ["Grenade", "Lança-granadas"], ["Huuma", "Shuriken Huuma"],
  ].map(([value, label]) => ({ value, label: `${label} (${value})` })),
  Ammo: [
    ["Arrow", "Flecha"], ["Dagger", "Adaga de arremesso"], ["Bullet", "Bala"], ["Shell", "Cartucho"],
    ["Grenade", "Granada"], ["Shuriken", "Shuriken"], ["Kunai", "Kunai"], ["Cannonball", "Bala de canhão"],
    ["Throwweapon", "Arma de arremesso"],
  ].map(([value, label]) => ({ value, label: `${label} (${value})` })),
  Card: [
    { value: "Normal", label: "Normal" },
    { value: "Enchant", label: "Encantamento (Enchant)" },
  ],
}

export function ItemDbGenerator() {
  const { toast } = useToast()
  const [itemId, setItemId] = useState("20001")
  const [aegisName, setAegisName] = useState("CUSTOM_ITEM")
  const [name, setName] = useState("Custom Item")
  const [type, setType] = useState("Weapon")
  const [subType, setSubType] = useState("Dagger")
  const [buy, setBuy] = useState(20000)
  const [sell, setSell] = useState(10000)
  const [weight, setWeight] = useState(100)
  const [attack, setAttack] = useState(0)
  const [magicAttack, setMagicAttack] = useState(0)
  const [defense, setDefense] = useState(0)
  const [range, setRange] = useState(1)
  const [slots, setSlots] = useState(0)
  const [gender, setGender] = useState("Both")
  const [locations, setLocations] = useState("Right_Hand")
  const [weaponLevel, setWeaponLevel] = useState(1)
  const [armorLevel, setArmorLevel] = useState(1)
  const [equipLevelMin, setEquipLevelMin] = useState(1)
  const [equipLevelMax, setEquipLevelMax] = useState(0)
  const [refineable, setRefineable] = useState(true)
  const [view, setView] = useState(1)
  const [script, setScript] = useState("")
  const [equipScript, setEquipScript] = useState("")
  const [unequipScript, setUnequipScript] = useState("")

  const [flags, setFlags] = useState({
    BuyingStore: false,
    DeadBranch: false,
    Container: false,
    UniqueId: false,
    BindOnEquip: false,
    DropAnnounce: false,
    NoConsume: false,
  })

  const [trade, setTrade] = useState({
    NoDrop: false,
    NoTrade: false,
    TradePartner: false,
    NoSell: false,
    NoCart: false,
    NoStorage: false,
    NoGuildStorage: false,
    NoMail: false,
    NoAuction: false,
  })

  const [generatedYaml, setGeneratedYaml] = useState("")
  const [showOutput, setShowOutput] = useState(false)

  const toggleFlag = (flag: string) => {
    setFlags({ ...flags, [flag]: !flags[flag as keyof typeof flags] })
  }

  const toggleTrade = (restriction: string) => {
    setTrade({ ...trade, [restriction]: !trade[restriction as keyof typeof trade] })
  }

  const generateYaml = () => {
    if (!itemId || !aegisName || !name) {
      toast({
        title: "Erro",
        description: "ID do item, AegisName e Nome são obrigatórios",
        variant: "destructive",
      })
      return
    }

    // Tipos que são equipamentos (campos de equipar só valem para estes)
    const isEquipment = type === "Weapon" || type === "Armor"

    let yaml = ""
    yaml += `  - Id: ${itemId}\n`
    yaml += `    AegisName: ${aegisName}\n`
    yaml += `    Name: ${writeScalar(name)}\n`
    yaml += `    Type: ${type}\n`

    // SubType usa o nome da constante SEM o prefixo (Dagger, 1hSword, Arrow...);
    // o rAthena adiciona W_/AMMO_ sozinho.
    const subTypeOptions = SUBTYPES[type]
    if (subTypeOptions && subTypeOptions.some((o) => o.value === subType)) {
      yaml += `    SubType: ${subType}\n`
    }

    yaml += `    Buy: ${buy}\n`
    yaml += `    Sell: ${sell}\n`
    yaml += `    Weight: ${weight}\n`

    if (attack > 0) {
      yaml += `    Attack: ${attack}\n`
    }

    if (magicAttack > 0) {
      yaml += `    MagicAttack: ${magicAttack}\n`
    }

    if (defense > 0) {
      yaml += `    Defense: ${defense}\n`
    }

    if (range > 0) {
      yaml += `    Range: ${range}\n`
    }

    if (slots > 0) {
      yaml += `    Slots: ${slots}\n`
    }

    if (isEquipment) {
      yaml += `    Gender: ${gender}\n`
    }

    if (isEquipment && locations) {
      // Locations é um mapa no rAthena (Right_Hand: true), não um valor simples
      yaml += `    Locations:\n      ${locations}: true\n`
    }

    if (type === "Weapon" && weaponLevel > 0) {
      yaml += `    WeaponLevel: ${weaponLevel}\n`
    }

    if (type === "Armor" && armorLevel > 0) {
      yaml += `    ArmorLevel: ${armorLevel}\n`
    }

    if (equipLevelMin > 0) {
      yaml += `    EquipLevelMin: ${equipLevelMin}\n`
    }

    if (equipLevelMax > 0) {
      yaml += `    EquipLevelMax: ${equipLevelMax}\n`
    }

    if (isEquipment) {
      yaml += `    Refineable: ${refineable}\n`
    }

    if (isEquipment && view > 0) {
      yaml += `    View: ${view}\n`
    }

    // Add flags if any are set to true
    const activeFlags = Object.entries(flags).filter(([_, value]) => value)
    if (activeFlags.length > 0) {
      yaml += `    Flags:\n`
      activeFlags.forEach(([flag, _]) => {
        yaml += `      ${flag}: true\n`
      })
    }

    // Add trade restrictions if any are set to true
    const activeTradeRestrictions = Object.entries(trade).filter(([_, value]) => value)
    if (activeTradeRestrictions.length > 0) {
      yaml += `    Trade:\n`
      yaml += `      Override: 100\n`
      activeTradeRestrictions.forEach(([restriction, _]) => {
        yaml += `      ${restriction}: true\n`
      })
    }

    // Add scripts if provided
    if (script) {
      yaml += `    Script: |\n`
      script.split("\n").forEach((line) => {
        yaml += `      ${line}\n`
      })
    }

    if (equipScript) {
      yaml += `    EquipScript: |\n`
      equipScript.split("\n").forEach((line) => {
        yaml += `      ${line}\n`
      })
    }

    if (unequipScript) {
      yaml += `    UnEquipScript: |\n`
      unequipScript.split("\n").forEach((line) => {
        yaml += `      ${line}\n`
      })
    }

    setGeneratedYaml(yaml)
    setShowOutput(true)

    toast({
      title: "YAML gerado com sucesso!",
      description: "Você pode copiar ou baixar o YAML agora.",
    })
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedYaml)
    toast({
      title: "Copiado!",
      description: "YAML copiado para a área de transferência.",
    })
  }

  const downloadYaml = () => {
    // O arquivo baixado precisa de Header/Body para ser um DB válido.
    // (Copiar continua só com a entrada, para colar dentro de um item_db existente.)
    const full = `Header:\n  Type: ITEM_DB\n  Version: 3\n\nBody:\n${generatedYaml}`
    downloadText(full, `${aegisName.toLowerCase()}_item_db.yml`, "application/x-yaml")
  }

  const closeOutput = () => {
    setShowOutput(false)
  }

  return (
    <>
      {showOutput ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <div className="mr-2 p-2 rounded-full bg-orange-100 dark:bg-orange-600/20">
                <div className="h-8 w-8 text-orange-600 dark:text-orange-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                    <line x1="12" y1="22.08" x2="12" y2="12"></line>
                  </svg>
                </div>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">YAML Gerado</h2>
            </div>
            <Button variant="outline" onClick={closeOutput} className="border-slate-200 dark:border-slate-700">
              Voltar
            </Button>
          </div>

          <ScrollArea className="h-[400px]">
            <div className="bg-slate-50 dark:bg-slate-900 rounded-md p-4 border border-slate-200 dark:border-slate-700">
              <pre className="text-sm text-slate-800 dark:text-slate-100 font-mono whitespace-pre-wrap">
                {generatedYaml}
              </pre>
            </div>
          </ScrollArea>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={copyToClipboard}
              className="flex-1 border-slate-200 dark:border-slate-700"
            >
              <Copy className="h-4 w-4 mr-2" /> Copiar
            </Button>
            <Button variant="outline" onClick={downloadYaml} className="flex-1 border-slate-200 dark:border-slate-700">
              <FileDown className="h-4 w-4 mr-2" /> Baixar
            </Button>
          </div>
        </div>
      ) : (
        <Tabs defaultValue="basic">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">Básico</TabsTrigger>
            <TabsTrigger value="equip">Equipamento</TabsTrigger>
            <TabsTrigger value="flags">Flags</TabsTrigger>
            <TabsTrigger value="scripts">Scripts</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="item-id">ID do Item</Label>
                <Input
                  id="item-id"
                  value={itemId}
                  onChange={(e) => setItemId(e.target.value)}
                  placeholder="Ex: 20001"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="aegis-name">AegisName</Label>
                <Input
                  id="aegis-name"
                  value={aegisName}
                  onChange={(e) => setAegisName(e.target.value)}
                  placeholder="Ex: CUSTOM_SWORD"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Custom Sword"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Tipo</Label>
                <Select value={type} onValueChange={(v) => {
                    setType(v)
                    setSubType(SUBTYPES[v]?.[0]?.value ?? "")
                  }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Healing">Cura (poções)</SelectItem>
                    <SelectItem value="Weapon">Arma</SelectItem>
                    <SelectItem value="Armor">Armadura</SelectItem>
                    <SelectItem value="Ammo">Munição</SelectItem>
                    <SelectItem value="Card">Carta</SelectItem>
                    <SelectItem value="Usable">Usável</SelectItem>
                    <SelectItem value="Etc">Etc</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {SUBTYPES[type] && (
                <div className="space-y-2">
                  <Label htmlFor="sub-type">SubTipo</Label>
                  <Select value={subType} onValueChange={setSubType}>
                    <SelectTrigger id="sub-type">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUBTYPES[type].map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="buy">Preço de Compra</Label>
                <Input id="buy" type="number" value={buy} onChange={(e) => setBuy(Number(e.target.value))} min="0" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sell">Preço de Venda</Label>
                <Input id="sell" type="number" value={sell} onChange={(e) => setSell(Number(e.target.value))} min="0" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="weight">Peso</Label>
                <Input
                  id="weight"
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  min="0"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="equip" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="attack">Ataque</Label>
                <Input
                  id="attack"
                  type="number"
                  value={attack}
                  onChange={(e) => setAttack(Number(e.target.value))}
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="magic-attack">Ataque Mágico</Label>
                <Input
                  id="magic-attack"
                  type="number"
                  value={magicAttack}
                  onChange={(e) => setMagicAttack(Number(e.target.value))}
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="defense">Defesa</Label>
                <Input
                  id="defense"
                  type="number"
                  value={defense}
                  onChange={(e) => setDefense(Number(e.target.value))}
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="range">Alcance</Label>
                <Input
                  id="range"
                  type="number"
                  value={range}
                  onChange={(e) => setRange(Number(e.target.value))}
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slots">Slots</Label>
                <Input
                  id="slots"
                  type="number"
                  value={slots}
                  onChange={(e) => setSlots(Number(e.target.value))}
                  min="0"
                  max="4"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gênero</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o gênero" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Both">Ambos</SelectItem>
                    <SelectItem value="Male">Masculino</SelectItem>
                    <SelectItem value="Female">Feminino</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="locations">Localização</Label>
                <Select value={locations} onValueChange={setLocations}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a localização" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Right_Hand">Mão Direita</SelectItem>
                    <SelectItem value="Left_Hand">Mão Esquerda</SelectItem>
                    <SelectItem value="Both_Hand">Duas Mãos</SelectItem>
                    <SelectItem value="Upper_Head">Cabeça Superior</SelectItem>
                    <SelectItem value="Middle_Head">Cabeça Média</SelectItem>
                    <SelectItem value="Lower_Head">Cabeça Inferior</SelectItem>
                    <SelectItem value="Armor">Armadura</SelectItem>
                    <SelectItem value="Garment">Capa</SelectItem>
                    <SelectItem value="Shoes">Sapatos</SelectItem>
                    <SelectItem value="Right_Accessory">Acessório Direito</SelectItem>
                    <SelectItem value="Left_Accessory">Acessório Esquerdo</SelectItem>
                    <SelectItem value="Costume_Upper_Head">Costume Cabeça Superior</SelectItem>
                    <SelectItem value="Costume_Middle_Head">Costume Cabeça Média</SelectItem>
                    <SelectItem value="Costume_Lower_Head">Costume Cabeça Inferior</SelectItem>
                    <SelectItem value="Costume_Garment">Costume Capa</SelectItem>
                    <SelectItem value="Ammo">Munição</SelectItem>
                    <SelectItem value="Shadow_Armor">Shadow Armadura</SelectItem>
                    <SelectItem value="Shadow_Weapon">Shadow Arma</SelectItem>
                    <SelectItem value="Shadow_Shield">Shadow Escudo</SelectItem>
                    <SelectItem value="Shadow_Shoes">Shadow Sapatos</SelectItem>
                    <SelectItem value="Shadow_Right_Accessory">Shadow Acessório Direito</SelectItem>
                    <SelectItem value="Shadow_Left_Accessory">Shadow Acessório Esquerdo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {type === "Weapon" && (
                <div className="space-y-2">
                  <Label htmlFor="weapon-level">Nível da Arma</Label>
                  <Input
                    id="weapon-level"
                    type="number"
                    value={weaponLevel}
                    onChange={(e) => setWeaponLevel(Number(e.target.value))}
                    min="1"
                    max="4"
                  />
                </div>
              )}

              {type === "Armor" && (
                <div className="space-y-2">
                  <Label htmlFor="armor-level">Nível da Armadura</Label>
                  <Input
                    id="armor-level"
                    type="number"
                    value={armorLevel}
                    onChange={(e) => setArmorLevel(Number(e.target.value))}
                    min="1"
                    max="4"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="equip-level-min">Nível Mínimo para Equipar</Label>
                <Input
                  id="equip-level-min"
                  type="number"
                  value={equipLevelMin}
                  onChange={(e) => setEquipLevelMin(Number(e.target.value))}
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="equip-level-max">Nível Máximo para Equipar</Label>
                <Input
                  id="equip-level-max"
                  type="number"
                  value={equipLevelMax}
                  onChange={(e) => setEquipLevelMax(Number(e.target.value))}
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="view">View ID</Label>
                <Input id="view" type="number" value={view} onChange={(e) => setView(Number(e.target.value))} min="0" />
              </div>

              <div className="flex items-center space-x-2 pt-6">
                <Switch id="refineable" checked={refineable} onCheckedChange={setRefineable} />
                <Label htmlFor="refineable">Refinável</Label>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="flags" className="space-y-4">
            <Card className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
              <CardContent className="pt-6">
                <h3 className="text-lg font-medium mb-4 text-slate-900 dark:text-white">Flags</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(flags).map(([flag, value]) => (
                    <div key={flag} className="flex items-center space-x-2">
                      <Switch id={`flag-${flag}`} checked={value} onCheckedChange={() => toggleFlag(flag)} />
                      <Label htmlFor={`flag-${flag}`} className="text-slate-700 dark:text-slate-300">
                        {flag}
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
              <CardContent className="pt-6">
                <h3 className="text-lg font-medium mb-4 text-slate-900 dark:text-white">Restrições de Comércio</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(trade).map(([restriction, value]) => (
                    <div key={restriction} className="flex items-center space-x-2">
                      <Switch
                        id={`trade-${restriction}`}
                        checked={value}
                        onCheckedChange={() => toggleTrade(restriction)}
                      />
                      <Label htmlFor={`trade-${restriction}`} className="text-slate-700 dark:text-slate-300">
                        {restriction}
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="scripts" className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="script">Script</Label>
                <Textarea
                  id="script"
                  value={script}
                  onChange={(e) => setScript(e.target.value)}
                  placeholder="Script executado ao usar o item"
                  rows={5}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="equip-script">Script de Equipar</Label>
                <Textarea
                  id="equip-script"
                  value={equipScript}
                  onChange={(e) => setEquipScript(e.target.value)}
                  placeholder="Script executado ao equipar o item"
                  rows={5}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="unequip-script">Script de Desequipar</Label>
                <Textarea
                  id="unequip-script"
                  value={unequipScript}
                  onChange={(e) => setUnequipScript(e.target.value)}
                  placeholder="Script executado ao desequipar o item"
                  rows={5}
                />
              </div>
            </div>
          </TabsContent>

          <div className="flex flex-col gap-4 mt-8">
            <Button onClick={generateYaml} className="w-full">
              Gerar YAML
            </Button>
          </div>
        </Tabs>
      )}
    </>
  )
}
