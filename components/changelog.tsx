"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

type ChangeType = "feature" | "improvement" | "fix"
type Component = "all" | "mob-db" | "item-db" | "shop" | "npc" | "ui" | "auth" | "admin"

type ChangelogEntry = {
  date: string
  version: string
  changes: {
    type: ChangeType
    component: Component
    description: string
  }[]
}

const changelog: ChangelogEntry[] = [
  {
    date: "26/04/2024",
    version: "1.3.0",
    changes: [
      {
        type: "improvement",
        component: "item-db",
        description: "Melhorado o gerador de Item DB com visualização separada para o YAML gerado",
      },
      {
        type: "improvement",
        component: "shop",
        description: "Melhorado o gerador de Shop com visualização separada para o script gerado",
      },
      {
        type: "feature",
        component: "ui",
        description: "Adicionada página de Changelog para acompanhar as atualizações da plataforma",
      },
      {
        type: "improvement",
        component: "ui",
        description: "Atualizado o componente Navbar para melhor desempenho",
      },
    ],
  },
  {
    date: "20/04/2024",
    version: "1.2.5",
    changes: [
      {
        type: "improvement",
        component: "mob-db",
        description: "Melhorado o layout do gerador de Mob DB para monitores menores",
      },
      {
        type: "fix",
        component: "item-db",
        description: "Corrigido problema com a geração de YAML para itens com scripts longos",
      },
      {
        type: "improvement",
        component: "ui",
        description: "Melhorada a responsividade geral da plataforma",
      },
    ],
  },
  {
    date: "15/04/2024",
    version: "1.2.0",
    changes: [
      {
        type: "feature",
        component: "npc",
        description: "Adicionado gerador de NPC Teleportador",
      },
      {
        type: "improvement",
        component: "shop",
        description: "Adicionado suporte para Cash Shop no gerador de lojas",
      },
      {
        type: "fix",
        component: "auth",
        description: "Corrigido problema de login com contas Google",
      },
    ],
  },
  {
    date: "05/04/2024",
    version: "1.1.0",
    changes: [
      {
        type: "feature",
        component: "admin",
        description: "Adicionado painel de administração com estatísticas",
      },
      {
        type: "improvement",
        component: "ui",
        description: "Implementado tema escuro em toda a plataforma",
      },
      {
        type: "fix",
        component: "mob-db",
        description: "Corrigido problema com a geração de drops MVP",
      },
    ],
  },
  {
    date: "01/04/2024",
    version: "1.0.0",
    changes: [
      {
        type: "feature",
        component: "ui",
        description: "Lançamento inicial da plataforma Tools Help rAthena",
      },
      {
        type: "feature",
        component: "mob-db",
        description: "Adicionado gerador de Mob DB",
      },
      {
        type: "feature",
        component: "item-db",
        description: "Adicionado gerador de Item DB",
      },
      {
        type: "feature",
        component: "shop",
        description: "Adicionado gerador de Shop",
      },
    ],
  },
]

export function Changelog() {
  const [filter, setFilter] = useState<Component>("all")

  const getTypeColor = (type: ChangeType) => {
    switch (type) {
      case "feature":
        return "bg-green-500"
      case "improvement":
        return "bg-blue-500"
      case "fix":
        return "bg-amber-500"
      default:
        return "bg-slate-500"
    }
  }

  const getTypeLabel = (type: ChangeType) => {
    switch (type) {
      case "feature":
        return "Novo"
      case "improvement":
        return "Melhoria"
      case "fix":
        return "Correção"
      default:
        return "Outro"
    }
  }

  const getComponentLabel = (component: Component) => {
    switch (component) {
      case "all":
        return "Todos"
      case "mob-db":
        return "Mob DB"
      case "item-db":
        return "Item DB"
      case "shop":
        return "Shop"
      case "npc":
        return "NPC"
      case "ui":
        return "Interface"
      case "auth":
        return "Autenticação"
      case "admin":
        return "Admin"
      default:
        return component
    }
  }

  const filteredChangelog = changelog
    .map((entry) => ({
      ...entry,
      changes: entry.changes.filter((change) => filter === "all" || change.component === filter),
    }))
    .filter((entry) => entry.changes.length > 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <Tabs defaultValue="all" className="w-full sm:w-auto">
          <TabsList>
            <TabsTrigger value="all">Todas</TabsTrigger>
            <TabsTrigger value="feature">Novos</TabsTrigger>
            <TabsTrigger value="improvement">Melhorias</TabsTrigger>
            <TabsTrigger value="fix">Correções</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="w-full sm:w-[200px]">
          <Select value={filter} onValueChange={(value) => setFilter(value as Component)}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por componente" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os componentes</SelectItem>
              <SelectItem value="mob-db">Mob DB</SelectItem>
              <SelectItem value="item-db">Item DB</SelectItem>
              <SelectItem value="shop">Shop</SelectItem>
              <SelectItem value="npc">NPC</SelectItem>
              <SelectItem value="ui">Interface</SelectItem>
              <SelectItem value="auth">Autenticação</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <ScrollArea className="h-[600px] pr-4">
        <div className="space-y-6">
          {filteredChangelog.map((entry, index) => (
            <Card key={index} className="border-border">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle>{entry.version}</CardTitle>
                  <Badge variant="outline">{entry.date}</Badge>
                </div>
                <CardDescription>
                  {entry.changes.length} {entry.changes.length === 1 ? "atualização" : "atualizações"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {entry.changes.map((change, changeIndex) => (
                    <li key={changeIndex} className="flex items-start gap-2">
                      <Badge className={`${getTypeColor(change.type)} mt-0.5`}>{getTypeLabel(change.type)}</Badge>
                      <div>
                        <span className="font-medium">{getComponentLabel(change.component)}</span>: {change.description}
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
