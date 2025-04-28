import { FileSection } from "@/components/category/file-section"
import { Container } from "@/components/ui/container"

export default function FilesPage() {
  return (
    <Container>
      <h1 className="text-3xl font-bold mb-4">Arquivos</h1>
      <p className="text-muted-foreground mb-8">
        Baixe arquivos, scripts, mapas e outros recursos para seu servidor Ragnarok Online.
      </p>
      <FileSection />
    </Container>
  )
}
