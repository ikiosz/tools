"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Trash, Copy, FileDown } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useTheme } from "next-themes"

type MobDrop = {
  item: string
  rate: number
  stealProtected: boolean
  name: string
}

type MvpDrop = {
  item: string
  rate: number
  name: string
}

export function MobDbGenerator() {
  const { toast } = useToast()
  const { theme } = useTheme()
  // Vazio de propósito: o antigo padrão 1001 sobrescrevia o Scorpion
  const [mobId, setMobId] = useState("")
  const [aegisName, setAegisName] = useState("CUSTOM_MOB")
  const [name, setName] = useState("Custom Mob")
  const [japaneseName, setJapaneseName] = useState("")
  const [level, setLevel] = useState(1)
  const [hp, setHp] = useState(1000)
  const [sp, setSp] = useState(100)
  const [baseExp, setBaseExp] = useState(500)
  const [jobExp, setJobExp] = useState(250)
  const [mvpExp, setMvpExp] = useState(0)
  const [attack, setAttack] = useState(100)
  const [attack2, setAttack2] = useState(150)
  const [defense, setDefense] = useState(20)
  const [magicDefense, setMagicDefense] = useState(15)
  const [str, setStr] = useState(1)
  const [agi, setAgi] = useState(1)
  const [vit, setVit] = useState(1)
  const [int, setInt] = useState(1)
  const [dex, setDex] = useState(1)
  const [luk, setLuk] = useState(1)
  const [attackRange, setAttackRange] = useState(1)
  const [skillRange, setSkillRange] = useState(10)
  const [chaseRange, setChaseRange] = useState(12)
  const [size, setSize] = useState("Small")
  const [race, setRace] = useState("Formless")
  const [element, setElement] = useState("Neutral")
  const [elementLevel, setElementLevel] = useState(1)
  const [walkSpeed, setWalkSpeed] = useState(200)
  const [attackDelay, setAttackDelay] = useState(1500)
  const [attackMotion, setAttackMotion] = useState(800)
  const [damageMotion, setDamageMotion] = useState(500)
  const [ai, setAi] = useState("06")
  const [class_, setClass] = useState("Normal")
  const [modes, setModes] = useState({
    CanMove: true,
    CanAttack: true,
    Detector: false,
    CastSensorIdle: false,
    // Nomes de modo válidos no MOB_DB v4 (Boss/Plant/NoKnockback não existem:
    // o rAthena avisava "Unknown monster mode" e ignorava)
    Mvp: false,
    ChangeChase: false,
    Aggressive: false,
    ChangeTargetMelee: false,
    ChangeTargetChase: false,
    TargetWeak: false,
    Looter: false,
    Assist: false,
    KnockBackImmune: false,
    StatusImmune: false,
    SkillImmune: false,
    TeleportBlock: false,
    FixedItemDrop: false,
  })

  const [drops, setDrops] = useState<MobDrop[]>([
    { item: "Jellopy", rate: 7000, stealProtected: false, name: "Jellopy" },
    { item: "Fluff", rate: 5000, stealProtected: false, name: "Fluff" },
  ])

  const [mvpDrops, setMvpDrops] = useState<MvpDrop[]>([])
  const [generatedYaml, setGeneratedYaml] = useState("")
  const [showOutput, setShowOutput] = useState(false)

  const addDrop = () => {
    setDrops([...drops, { item: "", rate: 1000, stealProtected: false, name: "" }])
  }

  const removeDrop = (index: number) => {
    setDrops(drops.filter((_, i) => i !== index))
  }

  const updateDrop = (index: number, field: keyof MobDrop, value: any) => {
    setDrops(drops.map((drop, i) => (i === index ? { ...drop, [field]: value } : drop)))
  }

  const addMvpDrop = () => {
    setMvpDrops([...mvpDrops, { item: "", rate: 1000, name: "" }])
  }

  const removeMvpDrop = (index: number) => {
    setMvpDrops(mvpDrops.filter((_, i) => i !== index))
  }

  const updateMvpDrop = (index: number, field: keyof MvpDrop, value: any) => {
    setMvpDrops(mvpDrops.map((drop, i) => (i === index ? { ...drop, [field]: value } : drop)))
  }

  const toggleMode = (mode: string) => {
    setModes({ ...modes, [mode]: !modes[mode as keyof typeof modes] })
  }

  const generateYaml = () => {
    if (!mobId || !aegisName || !name) {
      toast({
        title: "Erro",
        description: "ID do monstro, AegisName e Nome são obrigatórios",
        variant: "destructive",
      })
      return
    }

    // Quote a value for YAML, escaping internal double quotes
    const yamlStr = (value: string) => `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`

    let yaml = ""
    yaml += `Header:\n`
    yaml += `  Type: MOB_DB\n`
    yaml += `  Version: 4\n`
    yaml += `\n`
    yaml += `Body:\n`
    yaml += `  - Id: ${mobId}\n`
    yaml += `    AegisName: ${yamlStr(aegisName)}\n`
    yaml += `    Name: ${yamlStr(name)}\n`

    if (japaneseName) {
      yaml += `    JapaneseName: ${yamlStr(japaneseName)}\n`
    }

    yaml += `    Level: ${level}\n`
    yaml += `    Hp: ${hp}\n`
    yaml += `    Sp: ${sp}\n`
    yaml += `    BaseExp: ${baseExp}\n`
    yaml += `    JobExp: ${jobExp}\n`

    if (mvpExp > 0) {
      yaml += `    MvpExp: ${mvpExp}\n`
    }

    yaml += `    Attack: ${attack}\n`
    yaml += `    Attack2: ${attack2}\n`
    yaml += `    Defense: ${defense}\n`
    yaml += `    MagicDefense: ${magicDefense}\n`
    yaml += `    Str: ${str}\n`
    yaml += `    Agi: ${agi}\n`
    yaml += `    Vit: ${vit}\n`
    yaml += `    Int: ${int}\n`
    yaml += `    Dex: ${dex}\n`
    yaml += `    Luk: ${luk}\n`
    yaml += `    AttackRange: ${attackRange}\n`
    yaml += `    SkillRange: ${skillRange}\n`
    yaml += `    ChaseRange: ${chaseRange}\n`
    yaml += `    Size: ${size}\n`
    yaml += `    Race: ${race}\n`
    yaml += `    Element: ${element}\n`
    yaml += `    ElementLevel: ${elementLevel}\n`
    yaml += `    WalkSpeed: ${walkSpeed}\n`
    yaml += `    AttackDelay: ${attackDelay}\n`
    yaml += `    AttackMotion: ${attackMotion}\n`
    yaml += `    DamageMotion: ${damageMotion}\n`
    yaml += `    Ai: ${ai}\n`
    yaml += `    Class: ${class_}\n`

    // Add modes if any are set to true
    const activeModes = Object.entries(modes).filter(([_, value]) => value)
    if (activeModes.length > 0) {
      yaml += `    Modes:\n`
      activeModes.forEach(([mode, _]) => {
        yaml += `      ${mode}: true\n`
      })
    }

    // Add MVP drops if any (skip drops with empty item)
    const validMvpDrops = mvpDrops.filter((drop) => drop.item.trim() !== "")
    if (validMvpDrops.length > 0) {
      yaml += `    MvpDrops:\n`
      validMvpDrops.forEach((drop) => {
        yaml += `      - Item: ${drop.item}\n`
        yaml += `        Rate: ${drop.rate}\n`
      })
    }

    // Add normal drops (skip drops with empty item)
    const validDrops = drops.filter((drop) => drop.item.trim() !== "")
    if (validDrops.length > 0) {
      yaml += `    Drops:\n`
      validDrops.forEach((drop) => {
        yaml += `      - Item: ${drop.item}\n`
        yaml += `        Rate: ${drop.rate}\n`
        if (drop.stealProtected) {
          yaml += `        StealProtected: true\n`
        }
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
    const element = document.createElement("a")
    const file = new Blob([generatedYaml], { type: "text/plain" })
    element.href = URL.createObjectURL(file)
    element.download = `${aegisName.toLowerCase()}_mob.yml`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  // Voltar para o formulário
  const closeOutput = () => {
    setShowOutput(false)
  }

  if (showOutput) {
    return (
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
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">YAML Gerado</h2>
          </div>
          <Button variant="outline" onClick={closeOutput}>
            Voltar
          </Button>
        </div>

        <ScrollArea className="h-[400px]">
          <div className="bg-slate-100 dark:bg-slate-900 rounded-md p-4 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700">
            <pre className="text-sm whitespace-pre-wrap">{generatedYaml}</pre>
          </div>
        </ScrollArea>

        <div className="flex gap-2">
          <Button variant="outline" onClick={copyToClipboard} className="flex-1">
            <Copy className="h-4 w-4 mr-2" /> Copiar
          </Button>
          <Button variant="outline" onClick={downloadYaml} className="flex-1">
            <FileDown className="h-4 w-4 mr-2" /> Baixar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Tabs defaultValue="basic">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="basic">Básico</TabsTrigger>
        <TabsTrigger value="stats">Atributos</TabsTrigger>
        <TabsTrigger value="modes">Modos</TabsTrigger>
        <TabsTrigger value="drops">Drops</TabsTrigger>
      </TabsList>

      <TabsContent value="basic" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="mob-id">ID do Monstro</Label>
            <Input id="mob-id" value={mobId} onChange={(e) => setMobId(e.target.value)} placeholder="Use um ID livre, ex: 3900" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="aegis-name">AegisName</Label>
            <Input
              id="aegis-name"
              value={aegisName}
              onChange={(e) => setAegisName(e.target.value)}
              placeholder="Ex: PORING"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Poring" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="japanese-name">Nome em Japonês (opcional)</Label>
            <Input
              id="japanese-name"
              value={japaneseName}
              onChange={(e) => setJapaneseName(e.target.value)}
              placeholder="Ex: ポリン"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="level">Nível</Label>
            <Input id="level" type="number" value={level} onChange={(e) => setLevel(Number(e.target.value))} min="1" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hp">HP</Label>
            <Input id="hp" type="number" value={hp} onChange={(e) => setHp(Number(e.target.value))} min="1" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sp">SP</Label>
            <Input id="sp" type="number" value={sp} onChange={(e) => setSp(Number(e.target.value))} min="0" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="base-exp">Base EXP</Label>
            <Input
              id="base-exp"
              type="number"
              value={baseExp}
              onChange={(e) => setBaseExp(Number(e.target.value))}
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="job-exp">Job EXP</Label>
            <Input
              id="job-exp"
              type="number"
              value={jobExp}
              onChange={(e) => setJobExp(Number(e.target.value))}
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mvp-exp">MVP EXP</Label>
            <Input
              id="mvp-exp"
              type="number"
              value={mvpExp}
              onChange={(e) => setMvpExp(Number(e.target.value))}
              min="0"
            />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="stats" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <Label htmlFor="attack2">Ataque 2</Label>
            <Input
              id="attack2"
              type="number"
              value={attack2}
              onChange={(e) => setAttack2(Number(e.target.value))}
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
            <Label htmlFor="magic-defense">Defesa Mágica</Label>
            <Input
              id="magic-defense"
              type="number"
              value={magicDefense}
              onChange={(e) => setMagicDefense(Number(e.target.value))}
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="str">STR</Label>
            <Input id="str" type="number" value={str} onChange={(e) => setStr(Number(e.target.value))} min="1" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="agi">AGI</Label>
            <Input id="agi" type="number" value={agi} onChange={(e) => setAgi(Number(e.target.value))} min="1" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="vit">VIT</Label>
            <Input id="vit" type="number" value={vit} onChange={(e) => setVit(Number(e.target.value))} min="1" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="int">INT</Label>
            <Input id="int" type="number" value={int} onChange={(e) => setInt(Number(e.target.value))} min="1" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dex">DEX</Label>
            <Input id="dex" type="number" value={dex} onChange={(e) => setDex(Number(e.target.value))} min="1" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="luk">LUK</Label>
            <Input id="luk" type="number" value={luk} onChange={(e) => setLuk(Number(e.target.value))} min="1" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="attack-range">Alcance de Ataque</Label>
            <Input
              id="attack-range"
              type="number"
              value={attackRange}
              onChange={(e) => setAttackRange(Number(e.target.value))}
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="skill-range">Alcance de Skill</Label>
            <Input
              id="skill-range"
              type="number"
              value={skillRange}
              onChange={(e) => setSkillRange(Number(e.target.value))}
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="chase-range">Alcance de Perseguição</Label>
            <Input
              id="chase-range"
              type="number"
              value={chaseRange}
              onChange={(e) => setChaseRange(Number(e.target.value))}
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="size">Tamanho</Label>
            <Select value={size} onValueChange={setSize}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tamanho" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Small">Pequeno</SelectItem>
                <SelectItem value="Medium">Médio</SelectItem>
                <SelectItem value="Large">Grande</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="race">Raça</Label>
            <Select value={race} onValueChange={setRace}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a raça" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Formless">Amorfo</SelectItem>
                <SelectItem value="Undead">Morto-Vivo</SelectItem>
                <SelectItem value="Brute">Bruto</SelectItem>
                <SelectItem value="Plant">Planta</SelectItem>
                <SelectItem value="Insect">Inseto</SelectItem>
                <SelectItem value="Fish">Peixe</SelectItem>
                <SelectItem value="Demon">Demônio</SelectItem>
                <SelectItem value="DemiHuman">Semi-Humano</SelectItem>
                <SelectItem value="Angel">Anjo</SelectItem>
                <SelectItem value="Dragon">Dragão</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="element">Elemento</Label>
            <Select value={element} onValueChange={setElement}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o elemento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Neutral">Neutro</SelectItem>
                <SelectItem value="Water">Água</SelectItem>
                <SelectItem value="Earth">Terra</SelectItem>
                <SelectItem value="Fire">Fogo</SelectItem>
                <SelectItem value="Wind">Vento</SelectItem>
                <SelectItem value="Poison">Veneno</SelectItem>
                <SelectItem value="Holy">Sagrado</SelectItem>
                <SelectItem value="Dark">Sombrio</SelectItem>
                <SelectItem value="Ghost">Fantasma</SelectItem>
                <SelectItem value="Undead">Morto-Vivo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="element-level">Nível do Elemento</Label>
            <Input
              id="element-level"
              type="number"
              value={elementLevel}
              onChange={(e) => setElementLevel(Number(e.target.value))}
              min="1"
              max="4"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="walk-speed">Velocidade de Movimento</Label>
            <Input
              id="walk-speed"
              type="number"
              value={walkSpeed}
              onChange={(e) => setWalkSpeed(Number(e.target.value))}
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="attack-delay">Delay de Ataque</Label>
            <Input
              id="attack-delay"
              type="number"
              value={attackDelay}
              onChange={(e) => setAttackDelay(Number(e.target.value))}
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="attack-motion">Animação de Ataque</Label>
            <Input
              id="attack-motion"
              type="number"
              value={attackMotion}
              onChange={(e) => setAttackMotion(Number(e.target.value))}
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="damage-motion">Animação de Dano</Label>
            <Input
              id="damage-motion"
              type="number"
              value={damageMotion}
              onChange={(e) => setDamageMotion(Number(e.target.value))}
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ai">AI</Label>
            <Input id="ai" value={ai} onChange={(e) => setAi(e.target.value)} placeholder="Ex: 06" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="class">Classe</Label>
            <Select value={class_} onValueChange={setClass}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a classe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Normal">Normal</SelectItem>
                <SelectItem value="Boss">Boss</SelectItem>
                <SelectItem value="Guardian">Guardião</SelectItem>
                <SelectItem value="Battlefield">Campo de Batalha</SelectItem>
                <SelectItem value="Event">Evento</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="modes" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(modes).map(([mode, value]) => (
            <div key={mode} className="flex items-center space-x-2">
              <input
                type="checkbox"
                id={`mode-${mode}`}
                checked={value}
                onChange={() => toggleMode(mode)}
                className="h-4 w-4"
              />
              <Label htmlFor={`mode-${mode}`}>{mode}</Label>
            </div>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="drops" className="space-y-4">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Drops Normais</h3>
            <Button variant="outline" size="sm" onClick={addDrop}>
              <Plus className="h-4 w-4 mr-1" /> Adicionar Drop
            </Button>
          </div>

          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-2">
              {drops.map((drop, index) => (
                <Card key={index} className="bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-700">
                  <CardContent className="pt-4 pb-4">
                    <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
                      <div>
                        <Label className="text-xs">Item</Label>
                        <Input
                          value={drop.item}
                          onChange={(e) => updateDrop(index, "item", e.target.value)}
                          placeholder="Ex: Jellopy"
                          className="h-8 mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-xs">Taxa (1/10000)</Label>
                        <Input
                          type="number"
                          value={drop.rate}
                          onChange={(e) => updateDrop(index, "rate", Number(e.target.value))}
                          min="1"
                          max="10000"
                          className="h-8 mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-xs">Nome (opcional)</Label>
                        <Input
                          value={drop.name}
                          onChange={(e) => updateDrop(index, "name", e.target.value)}
                          placeholder="Nome do item"
                          className="h-8 mt-1"
                        />
                      </div>

                      <div className="flex items-center space-x-2 self-end">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id={`steal-protected-${index}`}
                            checked={drop.stealProtected}
                            onChange={(e) => updateDrop(index, "stealProtected", e.target.checked)}
                            className="h-4 w-4"
                          />
                          <Label htmlFor={`steal-protected-${index}`} className="ml-1 text-xs">
                            Protegido
                          </Label>
                        </div>
                        <Button variant="destructive" size="icon" onClick={() => removeDrop(index)} className="h-8 w-8">
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>

          <div className="flex justify-between items-center mt-6">
            <h3 className="text-lg font-medium">Drops MVP</h3>
            <Button variant="outline" size="sm" onClick={addMvpDrop}>
              <Plus className="h-4 w-4 mr-1" /> Adicionar Drop MVP
            </Button>
          </div>

          <ScrollArea className="h-[200px] pr-4">
            <div className="space-y-2">
              {mvpDrops.map((drop, index) => (
                <Card key={index} className="bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-700">
                  <CardContent className="pt-4 pb-4">
                    <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
                      <div>
                        <Label className="text-xs">Item</Label>
                        <Input
                          value={drop.item}
                          onChange={(e) => updateMvpDrop(index, "item", e.target.value)}
                          placeholder="Ex: Emperium"
                          className="h-8 mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-xs">Taxa (1/10000)</Label>
                        <Input
                          type="number"
                          value={drop.rate}
                          onChange={(e) => updateMvpDrop(index, "rate", Number(e.target.value))}
                          min="1"
                          max="10000"
                          className="h-8 mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-xs">Nome (opcional)</Label>
                        <Input
                          value={drop.name}
                          onChange={(e) => updateMvpDrop(index, "name", e.target.value)}
                          placeholder="Nome do item"
                          className="h-8 mt-1"
                        />
                      </div>

                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => removeMvpDrop(index)}
                        className="h-8 w-8 self-end"
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>
      </TabsContent>

      <div className="flex flex-col gap-4 mt-8">
        <Button onClick={generateYaml} className="w-full">
          Gerar YAML
        </Button>
      </div>
    </Tabs>
  )
}
