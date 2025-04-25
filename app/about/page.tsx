import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import Image from "next/image"

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="mb-6">
            <Image src="/logo.png" alt="Tools Help rAthena Logo" width={150} height={150} className="rounded-md" />
          </div>
          <h1 className="text-4xl font-bold text-center text-white mb-8">Sobre o Tools Help rAthena</h1>

          <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-8 max-w-3xl w-full">
            <h2 className="text-2xl font-bold text-white mb-4">Nossa Missão</h2>
            <p className="text-gray-300 mb-6">
              O Tools Help rAthena foi criado para auxiliar administradores de servidores Ragnarok Online que utilizam o
              emulador rAthena. Nossa missão é simplificar o processo de criação e configuração de servidores,
              fornecendo ferramentas intuitivas e eficientes.
            </p>

            <h2 className="text-2xl font-bold text-white mb-4">Ferramentas Disponíveis</h2>
            <p className="text-gray-300 mb-6">
              Oferecemos uma variedade de ferramentas para ajudar na criação de NPCs, lojas, sistemas de recompensas,
              configuração de monstros, itens e muito mais. Todas as ferramentas são projetadas para serem fáceis de
              usar e gerar código compatível com o emulador rAthena.
            </p>

            <h2 className="text-2xl font-bold text-white mb-4">Criador</h2>
            <p className="text-gray-300 mb-6">
              O Tools Help rAthena foi criado por <span className="text-green-400 font-semibold">AlfheiM</span>, um
              desenvolvedor apaixonado por Ragnarok Online e pela comunidade rAthena.
            </p>

            <h2 className="text-2xl font-bold text-white mb-4">Contribuições</h2>
            <p className="text-gray-300">
              Este projeto é de código aberto e aceita contribuições da comunidade. Se você tem ideias para novas
              ferramentas ou melhorias nas existentes, sinta-se à vontade para contribuir ou entrar em contato conosco.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
