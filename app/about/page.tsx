import { BrandMark, DISCORD_URL, DiscordIcon } from "@/components/brand"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Code2, Heart, Info, Target, Users } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sobre",
  description: "Conheça o Tools Help rAthena: ferramentas gratuitas para administradores de servidores Ragnarok Online.",
}

const SECTIONS = [
  {
    icon: Target,
    title: "Nossa missão",
    text: "O Tools Help rAthena foi criado para auxiliar administradores de servidores Ragnarok Online que utilizam o emulador rAthena. Nossa missão é simplificar a criação e configuração de servidores com ferramentas intuitivas e eficientes.",
  },
  {
    icon: Code2,
    title: "Ferramentas disponíveis",
    text: "Oferecemos ferramentas para criação de NPCs, lojas, sistemas de recompensas, configuração de monstros, itens e muito mais — todas pensadas para serem fáceis de usar e gerar código compatível com o rAthena.",
  },
  {
    icon: Heart,
    title: "Criador",
    text: "O projeto foi criado por AlfheiM, um desenvolvedor apaixonado por Ragnarok Online e pela comunidade rAthena.",
  },
  {
    icon: Users,
    title: "Contribuições",
    text: "O projeto aceita contribuições da comunidade. Se você tem ideias para novas ferramentas ou melhorias nas existentes, fale com a gente no Discord.",
  },
]

export default function AboutPage() {
  return (
    <main className="container max-w-4xl">
      <PageHeader
        eyebrow="Sobre"
        icon={<Info />}
        title="Sobre o Tools Help rAthena"
        description="Um projeto independente, feito pela comunidade e para a comunidade de Ragnarok Online."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {SECTIONS.map(({ icon: Icon, title, text }) => (
          <section key={title} className="rounded-xl border bg-card/70 p-6 backdrop-blur-sm">
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </span>
            <h2 className="mb-2 text-lg font-semibold">{title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
          </section>
        ))}
      </div>

      <div className="mt-6 flex flex-col items-center gap-4 rounded-xl border bg-card/70 p-8 text-center sm:flex-row sm:text-left">
        <BrandMark className="h-12 w-12 rounded-xl" iconClassName="h-6 w-6" />
        <div className="flex-1">
          <h2 className="text-lg font-semibold">Faça parte da comunidade</h2>
          <p className="text-sm text-muted-foreground">Tire dúvidas, sugira ferramentas e acompanhe as novidades.</p>
        </div>
        <Button asChild className="bg-[#5865F2] text-white hover:bg-[#4752C4]">
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
            <DiscordIcon className="h-4 w-4" /> Entrar no Discord
          </a>
        </Button>
      </div>
    </main>
  )
}
