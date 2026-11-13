import { Changelog } from "@/components/changelog"
import { PageHeader } from "@/components/page-header"
import { History } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Atualizações",
  description: "Histórico de melhorias e novos recursos do Tools Help rAthena.",
}

export default function ChangelogPage() {
  return (
    <main className="container max-w-4xl">
      <PageHeader
        eyebrow="Changelog"
        icon={<History />}
        title="Histórico de atualizações"
        description="Acompanhe as melhorias e os novos recursos adicionados à plataforma."
      />
      <Changelog />
    </main>
  )
}
