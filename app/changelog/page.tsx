import { Changelog } from "@/components/changelog"

export default function ChangelogPage() {
  return (
    <main className="container py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Histórico de Atualizações</h1>
        <p className="text-muted-foreground mb-8">
          Acompanhe todas as melhorias e novos recursos adicionados à plataforma Tools Help rAthena.
        </p>

        <Changelog />
      </div>
    </main>
  )
}
