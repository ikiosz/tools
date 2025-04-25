import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { SuggestionsGrid } from "@/components/suggestions-grid"

export default function SuggestionsPage() {
  return (
    <main className="min-h-screen theme-gradient">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center py-8">
          <h1 className="text-4xl font-bold text-center mb-4">Sugestões e Integrações</h1>
          <p className="text-xl text-center max-w-2xl mb-8">
            Ferramentas e integrações que estamos considerando adicionar ao rAthena Tools. Vote nas suas favoritas ou
            contribua com o desenvolvimento!
          </p>
        </div>
        <SuggestionsGrid />
      </div>
    </main>
  )
}
