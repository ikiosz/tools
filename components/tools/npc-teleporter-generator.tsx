"use client"

import { encodeCp1252 } from "@/lib/encoding"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Trash, Copy, FileDown, ArrowLeft, Code } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Define types for our teleporter generator
type TeleportLocation = {
  id: string
  name: string
  map: string
  x: string
  y: string
}

type DuplicateNPC = {
  map: string
  x: string
  y: string
  direction: string
  name: string
  sprite: string
}

export function NpcTeleporterGenerator() {
  const { toast } = useToast()

  // Basic NPC info
  const [npcName, setNpcName] = useState("Warper")
  const [npcSprite, setNpcSprite] = useState("494")
  const [npcMap, setNpcMap] = useState("prontera")
  const [npcX, setNpcX] = useState("156")
  const [npcY, setNpcY] = useState("193")
  const [npcDirection, setNpcDirection] = useState("5")
  const [enableLastWarp, setEnableLastWarp] = useState(true)

  // Category activation
  const [enableCities, setEnableCities] = useState(false)
  const [enableFields, setEnableFields] = useState(false)
  const [enableCaves, setEnableCaves] = useState(false)

  // Teleport locations by category - starting empty
  const [cityLocations, setCityLocations] = useState<TeleportLocation[]>([])
  const [fieldLocations, setFieldLocations] = useState<TeleportLocation[]>([])
  const [caveLocations, setCaveLocations] = useState<TeleportLocation[]>([])

  // Duplicate NPCs - starting empty
  const [duplicateNPCs, setDuplicateNPCs] = useState<DuplicateNPC[]>([])

  // UI state
  const [activeTab, setActiveTab] = useState("cities")
  const [showOutput, setShowOutput] = useState(false)
  const [output, setOutput] = useState("")

  // Add a location to a category
  const addLocation = (category: string) => {
    const newLocation: TeleportLocation = {
      id: `new_location_${Date.now()}`,
      name: "",
      map: "",
      x: "0",
      y: "0",
    }

    switch (category) {
      case "cities":
        setCityLocations([...cityLocations, newLocation])
        break
      case "fields":
        setFieldLocations([...fieldLocations, newLocation])
        break
      case "caves":
        setCaveLocations([...caveLocations, newLocation])
        break
    }
  }

  // Remove a location from a category
  const removeLocation = (category: string, index: number) => {
    switch (category) {
      case "cities":
        setCityLocations(cityLocations.filter((_, i) => i !== index))
        break
      case "fields":
        setFieldLocations(fieldLocations.filter((_, i) => i !== index))
        break
      case "caves":
        setCaveLocations(caveLocations.filter((_, i) => i !== index))
        break
    }
  }

  // Update a location
  const updateLocation = (category: string, index: number, field: keyof TeleportLocation, value: string) => {
    switch (category) {
      case "cities":
        const updatedCities = [...cityLocations]
        updatedCities[index] = { ...updatedCities[index], [field]: value }
        setCityLocations(updatedCities)
        break
      case "fields":
        const updatedFields = [...fieldLocations]
        updatedFields[index] = { ...updatedFields[index], [field]: value }
        setFieldLocations(updatedFields)
        break
      case "caves":
        const updatedCaves = [...caveLocations]
        updatedCaves[index] = { ...updatedCaves[index], [field]: value }
        setCaveLocations(updatedCaves)
        break
    }
  }

  // Add a duplicate NPC
  const addDuplicateNPC = () => {
    setDuplicateNPCs([
      ...duplicateNPCs,
      {
        map: "",
        x: "0",
        y: "0",
        direction: "4",
        name: `Teletransportador #${duplicateNPCs.length + 1}`,
        sprite: npcSprite,
      },
    ])
  }

  // Remove a duplicate NPC
  const removeDuplicateNPC = (index: number) => {
    setDuplicateNPCs(duplicateNPCs.filter((_, i) => i !== index))
  }

  // Update a duplicate NPC
  const updateDuplicateNPC = (index: number, field: keyof DuplicateNPC, value: string) => {
    const updatedDuplicates = [...duplicateNPCs]
    updatedDuplicates[index] = { ...updatedDuplicates[index], [field]: value }
    setDuplicateNPCs(updatedDuplicates)
  }

  // Generate script
  const generateScript = () => {
    try {
      // Validation
      if (!npcName.trim() || !npcMap.trim()) {
        toast({
          title: "Erro",
          description: "Nome do NPC e mapa são obrigatórios",
          variant: "destructive",
        })
        return
      }

      // A category is only "active" for menu/switch/label purposes when it is
      // enabled AND has at least one destination. This keeps the menu option,
      // the switch case (goto LABEL) and the LABEL: definition consistent.
      const hasCities = enableCities && cityLocations.length > 0
      const hasFields = enableFields && fieldLocations.length > 0
      const hasCaves = enableCaves && caveLocations.length > 0

      // Safe defaults for the NPC header to avoid malformed output
      const safeX = npcX.trim() || "0"
      const safeY = npcY.trim() || "0"
      const safeDir = npcDirection.trim() || "4"
      const safeSprite = npcSprite.trim() || "494"

      // Count enabled categories
      const enabledCategories = [hasCities, hasFields, hasCaves].filter(Boolean).length

      if (enabledCategories === 0) {
        toast({
          title: "Erro",
          description: "Ative pelo menos uma categoria (Cidades, Campos ou Cavernas) e adicione ao menos um destino",
          variant: "destructive",
        })
        return
      }

      // Destino sem mapa geraria warp "" (o jogador não vai a lugar nenhum)
      const semMapa = [
        ...(hasCities ? cityLocations : []),
        ...(hasFields ? fieldLocations : []),
        ...(hasCaves ? caveLocations : []),
      ].filter((loc) => !String(loc.map || "").trim())
      if (semMapa.length > 0) {
        toast({
          title: "Erro",
          description: `Preencha o mapa de: ${semMapa.map((l) => l.name || "(sem nome)").join(", ")}`,
          variant: "destructive",
        })
        return
      }

      // Generate script
      let script = `//--------------------------------------------------------------
// Teleportador – versão robusta com ordem alfabética${enableLastWarp ? " + Last Warp" : ""}
// Gerado por Tools Help rAthena
//--------------------------------------------------------------

`

      // Add global function if last warp is enabled
      if (enableLastWarp) {
        script += `// Função global de teleporte que grava o último mapa visitado
// ------------------------------------------------------------
function\tscript\tF_TeleWarp\t{
\t.@map$ = getarg(0);
\t.@x    = getarg(1);
\t.@y    = getarg(2);

\tset #lastwarp_map$, .@map$;
\tset #lastwarp_x,    .@x;
\tset #lastwarp_y,    .@y;

\twarp .@map$, .@x, .@y;
\tend;
}

`
      }

      // Main NPC
      script += `// NPC ---------------------------------------------------------
${npcMap},${safeX},${safeY},${safeDir}\tscript\t${npcName}\t${safeSprite},{

\t//--------------------------------------------
\t// Menu principal
\t//--------------------------------------------
\tmes "[Teleportador]";
\tmes "Olá aventureiro! Para onde deseja ir?";
\tnext;

\t.@s = select(
`

      // Build the select options based on enabled categories
      const selectOptions = []
      if (hasCities) selectOptions.push(`\t\t"Cidades"`)
      if (hasFields) selectOptions.push(`\t\t"Campos"`)
      if (hasCaves) selectOptions.push(`\t\t"Cavernas"`)

      // Add last warp option if enabled
      if (enableLastWarp) {
        selectOptions[selectOptions.length - 1] += ` +\n\t\t((#lastwarp_map$ != "") ? ":Último mapa visitado" : "")`
      }

      script += selectOptions.join(",\n") + "\n\t);\n\n"

      // Build the switch statement based on enabled categories
      script += "\tswitch (.@s) {\n"
      let caseNumber = 1

      if (hasCities) {
        script += `\tcase ${caseNumber}:  goto CIDADES;\n`
        caseNumber++
      }

      if (hasFields) {
        script += `\tcase ${caseNumber}:  goto CAMPOS;\n`
        caseNumber++
      }

      if (hasCaves) {
        script += `\tcase ${caseNumber}:  goto CAVERNAS;\n`
        caseNumber++
      }

      if (enableLastWarp) {
        script += `\tcase ${caseNumber}:  callfunc "F_TeleWarp", #lastwarp_map$, #lastwarp_x, #lastwarp_y;\n\t          end;\n`
      }

      script += "\t}\n\n"

      // Add cities section if enabled
      if (hasCities) {
        script += `//------------------------------------------------------------
// CIDADES (ordem alfabética)
//------------------------------------------------------------
CIDADES:
\tmes "[Teleportador]";
\tmes "Escolha a cidade:";
\tnext;
\tmenu
${cityLocations.map((loc, i) => `\t\t"${loc.name}",\t\tL_C${i + 1},`).join("\n")}
\t\t"« Voltar",\t\t-;
\tclose;

${cityLocations
  .map(
    // Rótulos curtos (L_C1...): o rAthena recusa rótulos com mais de 23 caracteres.
    (loc, i) =>
      `L_C${i + 1}:\t${
        enableLastWarp
          ? `callfunc "F_TeleWarp", "${loc.map}", ${loc.x}, ${loc.y};`
          : `warp "${loc.map}", ${loc.x}, ${loc.y};`
      }\tend;`,
  )
  .join("\n")}

`
      }

      // Add fields section if enabled
      if (hasFields) {
        script += `//------------------------------------------------------------
// CAMPOS (ordem alfabética)
//------------------------------------------------------------
CAMPOS:
\tmes "[Teleportador]";
\tmes "Escolha o campo:";
\tnext;
\tmenu
${fieldLocations.map((loc, i) => `\t\t"${loc.name}",\tL_F${i + 1},`).join("\n")}
\t\t"« Voltar",\t\t\t\t-;
\tclose;

${fieldLocations
  .map(
    // Rótulos curtos (L_C1...): o rAthena recusa rótulos com mais de 23 caracteres.
    (loc, i) =>
      `L_F${i + 1}:\t${
        enableLastWarp
          ? `callfunc "F_TeleWarp", "${loc.map}", ${loc.x}, ${loc.y};`
          : `warp "${loc.map}", ${loc.x}, ${loc.y};`
      }\tend;`,
  )
  .join("\n")}

`
      }

      // Add caves section if enabled
      if (hasCaves) {
        script += `//------------------------------------------------------------
// CAVERNAS (ordem alfabética)
//------------------------------------------------------------
CAVERNAS:
\tmes "[Teleportador]";
\tmes "Escolha a caverna ou dungeon:";
\tnext;
\tmenu
${caveLocations.map((loc, i) => `\t\t"${loc.name}",\t\tL_D${i + 1},`).join("\n")}
\t\t"« Voltar",\t\t\t\t-;
\tclose;

${caveLocations
  .map(
    // Rótulos curtos (L_C1...): o rAthena recusa rótulos com mais de 23 caracteres.
    (loc, i) =>
      `L_D${i + 1}:\t${
        enableLastWarp
          ? `callfunc "F_TeleWarp", "${loc.map}", ${loc.x}, ${loc.y};`
          : `warp "${loc.map}", ${loc.x}, ${loc.y};`
      }\tend;`,
  )
  .join("\n")}

`
      }

      script += `}

`

      // Add duplicate NPCs
      duplicateNPCs.forEach((dup) => {
        script += `${dup.map},${dup.x},${dup.y},${dup.direction}\tduplicate(${npcName})\t${dup.name}\t${dup.sprite}\n`
      })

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
      const file = new Blob([encodeCp1252(output).bytes], { type: "text/plain;charset=windows-1252" }) // ANSI: o rAthena/cliente não entendem acentos em UTF-8
      element.href = URL.createObjectURL(file)
      element.download = `${npcName.replace(/\s+/g, "_")}_teleporter.txt`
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
                <h3 className="font-medium">Configuração do Teleportador</h3>
                <p className="text-sm text-muted-foreground">Preencha os detalhes do NPC</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="npc-name">Nome do NPC</Label>
                <Input
                  id="npc-name"
                  value={npcName}
                  onChange={(e) => setNpcName(e.target.value)}
                  placeholder="Ex: Warper"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="npc-sprite">Sprite do NPC</Label>
                <Input
                  id="npc-sprite"
                  value={npcSprite}
                  onChange={(e) => setNpcSprite(e.target.value)}
                  placeholder="Ex: 494"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="npc-map">Mapa</Label>
                <Input
                  id="npc-map"
                  value={npcMap}
                  onChange={(e) => setNpcMap(e.target.value)}
                  placeholder="Ex: prontera"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="npc-x">Coordenada X</Label>
                <Input id="npc-x" value={npcX} onChange={(e) => setNpcX(e.target.value)} placeholder="Ex: 156" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="npc-y">Coordenada Y</Label>
                <Input id="npc-y" value={npcY} onChange={(e) => setNpcY(e.target.value)} placeholder="Ex: 193" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="npc-direction">Direção</Label>
                <Input
                  id="npc-direction"
                  value={npcDirection}
                  onChange={(e) => setNpcDirection(e.target.value)}
                  placeholder="Ex: 5"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="enable-last-warp"
                checked={enableLastWarp}
                onCheckedChange={(checked) => setEnableLastWarp(!!checked)}
              />
              <Label htmlFor="enable-last-warp">Habilitar função de último teleporte</Label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enable-cities"
                  checked={enableCities}
                  onCheckedChange={(checked) => setEnableCities(!!checked)}
                />
                <Label htmlFor="enable-cities">Incluir Cidades</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enable-fields"
                  checked={enableFields}
                  onCheckedChange={(checked) => setEnableFields(!!checked)}
                />
                <Label htmlFor="enable-fields">Incluir Campos</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enable-caves"
                  checked={enableCaves}
                  onCheckedChange={(checked) => setEnableCaves(!!checked)}
                />
                <Label htmlFor="enable-caves">Incluir Cavernas</Label>
              </div>
            </div>

            <Tabs defaultValue="cities" value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="cities">Cidades</TabsTrigger>
                <TabsTrigger value="fields">Campos</TabsTrigger>
                <TabsTrigger value="caves">Cavernas</TabsTrigger>
              </TabsList>

              <TabsContent value="cities" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Cidades</h3>
                  <Button variant="outline" size="sm" onClick={() => addLocation("cities")} disabled={!enableCities}>
                    <Plus className="h-3 w-3 mr-1" /> Adicionar Cidade
                  </Button>
                </div>

                {!enableCities ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Ative a opção "Incluir Cidades" para adicionar destinos
                  </div>
                ) : cityLocations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Nenhuma cidade adicionada. Clique em "Adicionar Cidade" para começar.
                  </div>
                ) : (
                  cityLocations.map((location, index) => (
                    <Card key={index} className="theme-card">
                      <CardContent className="pt-4 pb-4">
                        <div className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-2 items-end">
                          <div className="space-y-1">
                            <Label className="text-xs">Nome</Label>
                            <Input
                              value={location.name}
                              onChange={(e) => updateLocation("cities", index, "name", e.target.value)}
                              placeholder="Ex: Prontera"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">ID</Label>
                            <Input
                              value={location.id}
                              onChange={(e) => updateLocation("cities", index, "id", e.target.value)}
                              placeholder="Ex: prontera"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Mapa</Label>
                            <Input
                              value={location.map}
                              onChange={(e) => updateLocation("cities", index, "map", e.target.value)}
                              placeholder="Ex: prontera"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">X</Label>
                            <Input
                              value={location.x}
                              onChange={(e) => updateLocation("cities", index, "x", e.target.value)}
                              placeholder="Ex: 156"
                              className="w-16"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Y</Label>
                            <Input
                              value={location.y}
                              onChange={(e) => updateLocation("cities", index, "y", e.target.value)}
                              placeholder="Ex: 191"
                              className="w-16"
                            />
                          </div>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => removeLocation("cities", index)}
                            className="h-8 w-8"
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="fields" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Campos</h3>
                  <Button variant="outline" size="sm" onClick={() => addLocation("fields")} disabled={!enableFields}>
                    <Plus className="h-3 w-3 mr-1" /> Adicionar Campo
                  </Button>
                </div>

                {!enableFields ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Ative a opção "Incluir Campos" para adicionar destinos
                  </div>
                ) : fieldLocations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Nenhum campo adicionado. Clique em "Adicionar Campo" para começar.
                  </div>
                ) : (
                  fieldLocations.map((location, index) => (
                    <Card key={index} className="theme-card">
                      <CardContent className="pt-4 pb-4">
                        <div className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-2 items-end">
                          <div className="space-y-1">
                            <Label className="text-xs">Nome</Label>
                            <Input
                              value={location.name}
                              onChange={(e) => updateLocation("fields", index, "name", e.target.value)}
                              placeholder="Ex: Arredores de Prontera"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">ID</Label>
                            <Input
                              value={location.id}
                              onChange={(e) => updateLocation("fields", index, "id", e.target.value)}
                              placeholder="Ex: prt_fild01"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Mapa</Label>
                            <Input
                              value={location.map}
                              onChange={(e) => updateLocation("fields", index, "map", e.target.value)}
                              placeholder="Ex: prt_fild01"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">X</Label>
                            <Input
                              value={location.x}
                              onChange={(e) => updateLocation("fields", index, "x", e.target.value)}
                              placeholder="Ex: 156"
                              className="w-16"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Y</Label>
                            <Input
                              value={location.y}
                              onChange={(e) => updateLocation("fields", index, "y", e.target.value)}
                              placeholder="Ex: 191"
                              className="w-16"
                            />
                          </div>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => removeLocation("fields", index)}
                            className="h-8 w-8"
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="caves" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Cavernas</h3>
                  <Button variant="outline" size="sm" onClick={() => addLocation("caves")} disabled={!enableCaves}>
                    <Plus className="h-3 w-3 mr-1" /> Adicionar Caverna
                  </Button>
                </div>

                {!enableCaves ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Ative a opção "Incluir Cavernas" para adicionar destinos
                  </div>
                ) : caveLocations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Nenhuma caverna adicionada. Clique em "Adicionar Caverna" para começar.
                  </div>
                ) : (
                  caveLocations.map((location, index) => (
                    <Card key={index} className="theme-card">
                      <CardContent className="pt-4 pb-4">
                        <div className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-2 items-end">
                          <div className="space-y-1">
                            <Label className="text-xs">Nome</Label>
                            <Input
                              value={location.name}
                              onChange={(e) => updateLocation("caves", index, "name", e.target.value)}
                              placeholder="Ex: Caverna de Payon"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">ID</Label>
                            <Input
                              value={location.id}
                              onChange={(e) => updateLocation("caves", index, "id", e.target.value)}
                              placeholder="Ex: pay_dun01"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Mapa</Label>
                            <Input
                              value={location.map}
                              onChange={(e) => updateLocation("caves", index, "map", e.target.value)}
                              placeholder="Ex: pay_dun01"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">X</Label>
                            <Input
                              value={location.x}
                              onChange={(e) => updateLocation("caves", index, "x", e.target.value)}
                              placeholder="Ex: 156"
                              className="w-16"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Y</Label>
                            <Input
                              value={location.y}
                              onChange={(e) => updateLocation("caves", index, "y", e.target.value)}
                              placeholder="Ex: 191"
                              className="w-16"
                            />
                          </div>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => removeLocation("caves", index)}
                            className="h-8 w-8"
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>

            <div className="space-y-4 mt-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">NPCs Duplicados</h3>
                <Button variant="outline" size="sm" onClick={addDuplicateNPC}>
                  <Plus className="h-3 w-3 mr-1" /> Adicionar NPC Duplicado
                </Button>
              </div>

              {duplicateNPCs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhum NPC duplicado adicionado. Clique em "Adicionar NPC Duplicado" para começar.
                </div>
              ) : (
                duplicateNPCs.map((dup, index) => (
                  <Card key={index} className="theme-card">
                    <CardContent className="pt-4 pb-4">
                      <div className="grid grid-cols-[1fr_auto_auto_auto_1fr_auto] gap-2 items-end">
                        <div className="space-y-1">
                          <Label className="text-xs">Mapa</Label>
                          <Input
                            value={dup.map}
                            onChange={(e) => updateDuplicateNPC(index, "map", e.target.value)}
                            placeholder="Ex: prontera"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">X</Label>
                          <Input
                            value={dup.x}
                            onChange={(e) => updateDuplicateNPC(index, "x", e.target.value)}
                            placeholder="Ex: 156"
                            className="w-16"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Y</Label>
                          <Input
                            value={dup.y}
                            onChange={(e) => updateDuplicateNPC(index, "y", e.target.value)}
                            placeholder="Ex: 191"
                            className="w-16"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Dir</Label>
                          <Input
                            value={dup.direction}
                            onChange={(e) => updateDuplicateNPC(index, "direction", e.target.value)}
                            placeholder="Ex: 4"
                            className="w-16"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Nome</Label>
                          <Input
                            value={dup.name}
                            onChange={(e) => updateDuplicateNPC(index, "name", e.target.value)}
                            placeholder="Ex: Teletransportador #alb"
                          />
                        </div>
                        <Button
                          variant="destructive"
                          size="icon"
                          onClick={() => removeDuplicateNPC(index)}
                          className="h-8 w-8"
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Generate button */}
            <div className="flex justify-end pt-4">
              <Button onClick={generateScript} className="bg-blue-600 hover:bg-blue-700">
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
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-600 text-white">2</div>
              <div>
                <h3 className="font-medium">Código</h3>
                <p className="text-sm text-muted-foreground">Visualize o resultado</p>
              </div>
            </div>

            <div className="border rounded-md p-4 bg-card text-foreground overflow-auto max-h-[400px]">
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
