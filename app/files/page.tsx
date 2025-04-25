import { Suspense } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import Loading from "./loading"
import { FilesGrid } from "@/components/files-grid"

export default function FilesPage() {
  return (
    <main className="min-h-screen theme-gradient">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Arquivos</h1>
        <Suspense fallback={<Loading />}>
          <FilesGrid />
        </Suspense>
      </div>
      <Footer />
    </main>
  )
}
