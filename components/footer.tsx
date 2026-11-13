import { BrandLogo, DISCORD_URL, DiscordIcon, YOUTUBE_URL } from "@/components/brand"
import { Youtube } from "lucide-react"
import Link from "next/link"

const COLUMNS = [
  {
    title: "Plataforma",
    links: [
      { href: "/", label: "Ferramentas" },
      { href: "/tutorial", label: "Tutoriais" },
      { href: "/changelog", label: "Atualizações" },
      { href: "/plans", label: "Seja apoiador" },
    ],
  },
  {
    title: "Projeto",
    links: [
      { href: "/about", label: "Sobre" },
      { href: "/privacidade", label: "Privacidade" },
      { href: "/termos", label: "Termos de uso" },
    ],
  },
]

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-24 border-t bg-card/30">
      <div className="container grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="flex max-w-sm flex-col gap-4">
          <BrandLogo />
          <p className="text-sm leading-relaxed text-muted-foreground">
            Ferramentas, downloads e tutoriais gratuitos para quem cria e administra servidores rAthena de Ragnarok
            Online.
          </p>
          <div className="flex gap-2">
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Discord"
              className="flex h-9 w-9 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <DiscordIcon className="h-4 w-4" />
            </a>
            <a
              href={YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="flex h-9 w-9 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Youtube className="h-4 w-4" />
            </a>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="mb-3 font-sans text-sm font-semibold">{col.title}</h3>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© {year} Tools Help rAthena. Desenvolvido por AlfheiM.</p>
          <p>Projeto independente, sem vínculo com a Gravity ou a equipe rAthena.</p>
        </div>
      </div>
    </footer>
  )
}
