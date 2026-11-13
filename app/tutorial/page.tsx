import { TutorialSection } from "@/components/category/tutorial-section"
import { PageHeader } from "@/components/page-header"
import { PlayCircle } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Tutoriais",
  description: "Tutoriais em vídeo para criar e personalizar seu servidor rAthena.",
}

export default function TutorialPage() {
  return (
    <main className="container">
      <PageHeader
        eyebrow="Tutoriais"
        icon={<PlayCircle />}
        title="Aprenda passo a passo"
        description="Vídeos para montar, configurar e personalizar seu servidor de Ragnarok Online."
      />
      <TutorialSection />
    </main>
  )
}
