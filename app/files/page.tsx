import { FileSection } from "@/components/category/file-section"
import { PageHeader } from "@/components/page-header"
import { FolderDown } from "lucide-react"

export default function FilesPage() {
  return (
    <main className="container">
      <PageHeader
        eyebrow="Downloads"
        icon={<FolderDown />}
        title="Arquivos"
        description="Baixe arquivos, scripts, mapas e outros recursos para seu servidor Ragnarok Online."
      />
      <FileSection />
    </main>
  )
}
