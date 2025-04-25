import { Navbar } from "@/components/navbar"
import Image from "next/image"
import { ThemeProvider } from "@/components/theme-provider"

export default function AboutPage() {
  return (
    <main className="min-h-screen theme-gradient">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="mb-6">
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
              <div className="hidden dark:block">
                <Image src="/logo.png" alt="Tools Help rAthena Logo" width={150} height={150} className="rounded-md" />
              </div>
              <div className="block dark:hidden">
                <Image
                  src="/logo-light.png"
                  alt="Tools Help rAthena Logo"
                  width={150}
                  height={150}
                  className="rounded-md"
                />
              </div>
            </ThemeProvider>
          </div>
          <h1 className="text-4xl font-bold text-center dark:text-white text-slate-900 mb-8">
            Sobre o Tools Help rAthena
          </h1>

          <div className="theme-card border rounded-lg p-8 max-w-3xl w-full shadow-lg">
            <h2 className="text-2xl font-bold dark:text-white text-slate-900 mb-4">Nossa Missão</h2>
            <p className="dark:text-gray-300 text-slate-700 mb-6">
              O Tools Help rAthena foi criado para auxiliar administradores de servidores Ragnarok Online que utilizam o
              emulador rAthena. Nossa missão é simplificar o processo de criação e configuração de servidores,
              fornecendo ferramentas intuitivas e eficientes.
            </p>

            <h2 className="text-2xl font-bold dark:text-white text-slate-900 mb-4">Ferramentas Disponíveis</h2>
            <p className="dark:text-gray-300 text-slate-700 mb-6">
              Oferecemos uma variedade de ferramentas para ajudar na criação de NPCs, lojas, sistemas de recompensas,
              configuração de monstros, itens e muito mais. Todas as ferramentas são projetadas para serem fáceis de
              usar e gerar código compatível com o emulador rAthena.
            </p>

            <h2 className="text-2xl font-bold dark:text-white text-slate-900 mb-4">Criador</h2>
            <p className="dark:text-gray-300 text-slate-700 mb-6">
              O Tools Help rAthena foi criado por{" "}
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">AlfheiM</span>, um desenvolvedor
              apaixonado por Ragnarok Online e pela comunidade rAthena.
            </p>

            <h2 className="text-2xl font-bold dark:text-white text-slate-900 mb-4">Contribuições</h2>
            <p className="dark:text-gray-300 text-slate-700">
              Este projeto é de código aberto e aceita contribuições da comunidade. Se você tem ideias para novas
              ferramentas ou melhorias nas existentes, sinta-se à vontade para contribuir ou entrar em contato conosco.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
