"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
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
    date: "12/11/2026",
    version: "2.0.0",
    changes: [
      { type: "feature", component: "ui", description: "Novo visual do site: tema escuro/claro repaginado, nova navbar, rodapé e página inicial" },
      { type: "feature", component: "ui", description: "Busca de ferramentas na área de trabalho" },
      { type: "improvement", component: "ui", description: "Tutoriais carregam o player só ao clicar, deixando a página bem mais leve" },
      { type: "fix", component: "ui", description: "Abas de tipo do changelog agora filtram de verdade" },
      { type: "fix", component: "auth", description: "Página de histórico não manda mais quem está logado para a tela de login" },
      { type: "fix", component: "item-db", description: "Tradutores de Item/Mob DB refeitos: traduzem de verdade para português (antes devolviam inglês), em segundos, sem bloquear pela API e mantendo o arquivo original intacto" },
      { type: "fix", component: "npc", description: "Tradutor de Scripts não corta mais falas longas e protege cores, variáveis e tags do cliente" },
      { type: "fix", component: "npc", description: "NPC Teleportador gerava rótulos longos demais (o NPC não carregava) e warp com sintaxe errada" },
      { type: "fix", component: "npc", description: "NPC de Quest: opção 'repetível' funcionava ao contrário e chamava uma função inexistente" },
      { type: "fix", component: "item-db", description: "Criador de Item DB: Locations, SubType e cabeçalho do arquivo agora no formato que o rAthena aceita" },
      { type: "fix", component: "mob-db", description: "Criador de Mob DB: modos válidos do MOB_DB v4 e ID padrão não sobrescreve mais o Scorpion" },
      { type: "fix", component: "ui", description: "Validador YAML refeito com parser real; a correção automática não corrompe mais arquivos" },
      { type: "fix", component: "ui", description: "Editor de msgstringtable abre o .txt do cliente e preserva os acentos (ANSI)" },
      { type: "fix", component: "shop", description: "Loja, Barter e Cash Shop: preço negativo, item duplicado e aba que não podia ser recriada" },
    ],
  },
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
  const [typeFilter, setTypeFilter] = useState<ChangeType | "all">("all")

  const getTypeColor = (type: ChangeType) => {
    switch (type) {
      case "feature":
        return "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
      case "improvement":
        return "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400"
      case "fix":
        return "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
      default:
        return "border-border bg-muted text-muted-foreground"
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
      changes: entry.changes.filter(
        (change) =>
          (filter === "all" || change.component === filter) && (typeFilter === "all" || change.type === typeFilter),
      ),
    }))
    .filter((entry) => entry.changes.length > 0)

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        {/* Antes essas abas não filtravam nada; agora filtram pelo tipo */}
        <Tabs value={typeFilter} onValueChange={(v) => setTypeFilter(v as ChangeType | "all")} className="w-full sm:w-auto">
          <TabsList className="h-auto rounded-lg border bg-card/70 p-1">
            <TabsTrigger value="all">Todas</TabsTrigger>
            <TabsTrigger value="feature">Novos</TabsTrigger>
            <TabsTrigger value="improvement">Melhorias</TabsTrigger>
            <TabsTrigger value="fix">Correções</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="w-full sm:w-[220px]">
          <Select value={filter} onValueChange={(value) => setFilter(value as Component)}>
            <SelectTrigger className="bg-card/70">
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

      {filteredChangelog.length === 0 && (
        <p className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
          Nenhuma atualização com esses filtros.
        </p>
      )}

      <ol className="relative space-y-8 border-l pl-6 sm:pl-8">
        {filteredChangelog.map((entry) => (
          <li key={entry.version} className="relative">
            <span className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-primary ring-4 ring-primary/15 sm:-left-[39px]" />
            <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-xl font-bold">v{entry.version}</h2>
              <span className="text-sm text-muted-foreground">{entry.date}</span>
              <span className="text-xs text-muted-foreground">
                · {entry.changes.length} {entry.changes.length === 1 ? "atualização" : "atualizações"}
              </span>
            </div>
            <ul className="divide-y rounded-xl border bg-card/70">
              {entry.changes.map((change, changeIndex) => (
                <li key={changeIndex} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:gap-3">
                  <Badge variant="outline" className={`${getTypeColor(change.type)} w-fit shrink-0 font-medium`}>
                    {getTypeLabel(change.type)}
                  </Badge>
                  <p className="text-sm leading-relaxed">
                    <span className="font-semibold">{getComponentLabel(change.component)}:</span>{" "}
                    <span className="text-muted-foreground">{change.description}</span>
                  </p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  )
}
