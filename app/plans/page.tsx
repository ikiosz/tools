import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { SupporterPage } from "@/components/supporter-page"

export default function PlansPage() {
  return (
    <main className="min-h-screen theme-gradient">
      <Navbar />
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Seja um Apoiador</h1>
          <p className="text-xl max-w-2xl mx-auto">
            Apoie o desenvolvimento do Tools Help rAthena e tenha acesso a recursos exclusivos
          </p>
        </div>
        <SupporterPage />
      </div>
    </main>
  )
}
