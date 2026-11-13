"use client"

import { CategoryTabs } from "@/components/category-tabs"
import { DiscordServerWidget } from "@/components/discord-server-widget"
import { StatisticsDisplay } from "@/components/statistics-display"
import { Button } from "@/components/ui/button"
import { ArrowRight, BookOpen, Code2, Database, Download, PlayCircle, Sparkles } from "lucide-react"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"

const FEATURES = [
  {
    icon: Code2,
    title: "Geradores de script",
    text: "NPCs de quest, teleportadores, lojas, barter e cash shop prontos para colar.",
  },
  {
    icon: Database,
    title: "Item & Mob DB",
    text: "Crie, traduza e valide arquivos .yml sem quebrar a sintaxe do rAthena.",
  },
  {
    icon: Download,
    title: "Arquivos e clientes",
    text: "Downloads organizados de clientes, emuladores, mapas e recursos.",
  },
  {
    icon: PlayCircle,
    title: "Tutoriais em vídeo",
    text: "Passo a passo para montar e personalizar seu servidor do zero.",
  },
]

export default function Home() {
  const { data: session, status } = useSession()
  const loggedIn = !!session?.user

  return (
    <main className="flex flex-col">
      {/* Hero */}
      <section className="container flex flex-col items-center pb-14 pt-16 text-center md:pb-20 md:pt-24">
        <div className="mb-6 animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Gratuito e feito pela comunidade brasileira
          </span>
        </div>

        <h1 className="max-w-4xl animate-fade-up text-4xl font-extrabold leading-[1.1] tracking-tight [animation-delay:60ms] sm:text-5xl md:text-6xl">
          O kit de ferramentas para o seu servidor <span className="text-gradient">rAthena</span>
        </h1>

        <p className="mt-5 max-w-2xl animate-fade-up text-base text-muted-foreground [animation-delay:120ms] md:text-lg">
          Geradores de script, editores de banco de dados, tradutores e downloads para administradores de Ragnarok
          Online — tudo num só lugar, direto no navegador.
        </p>

        <div className="mt-8 flex animate-fade-up flex-col items-center gap-3 [animation-delay:180ms] sm:flex-row">
          {status === "loading" ? (
            <div className="h-11 w-48 animate-pulse rounded-md bg-muted" />
          ) : loggedIn ? (
            <Button size="lg" asChild className="px-6">
              <a href="#ferramentas">
                Abrir ferramentas <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          ) : (
            <>
              <Button size="lg" asChild className="px-6">
                <Link href="/auth/register">
                  Criar conta grátis <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="px-6">
                <Link href="/auth/login">Já tenho conta</Link>
              </Button>
            </>
          )}
          <Button size="lg" variant="ghost" asChild className="px-4 text-muted-foreground">
            <Link href="/tutorial">
              <BookOpen className="h-4 w-4" /> Ver tutoriais
            </Link>
          </Button>
        </div>

        <div className="mt-10 animate-fade-up [animation-delay:240ms]">
          <DiscordServerWidget />
        </div>
      </section>

      {/* Destaques */}
      <section className="container">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border bg-card/60 p-5 backdrop-blur-sm">
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-sans text-sm font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Área de trabalho */}
      <section id="ferramentas" className="container scroll-mt-20 pt-20">
        <div className="mb-8 flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">Área de trabalho</span>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Tudo o que você precisa</h2>
          <p className="max-w-2xl text-muted-foreground">
            Escolha uma categoria e abra a ferramenta. Tudo roda direto no navegador.
          </p>
        </div>
        <CategoryTabs />
      </section>

      {/* Números */}
      <section className="container pt-16">
        <StatisticsDisplay />
      </section>

      {/* Publicidade */}
      <section className="container flex flex-col items-center gap-2 pt-12">
        <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground/70">Publicidade</span>
        <a href="https://runehost.com.br" target="_blank" rel="noopener noreferrer sponsored">
          <Image
            src="/banner-ad.gif"
            alt="Sua loja aqui - Espaço para você anunciar o seu serviço"
            width={470}
            height={70}
            className="h-auto max-w-full rounded-md border transition-opacity hover:opacity-90"
          />
        </a>
      </section>
    </main>
  )
}
