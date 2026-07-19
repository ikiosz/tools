import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Termos de Uso",
  description: "Termos de Uso do Tools Help rAthena: regras e condições para utilização do site.",
}

export default function TermosPage() {
  return (
    <main className="min-h-screen theme-gradient">
      <div className="container mx-auto px-4 py-12">
        <div className="theme-card border rounded-lg p-8 max-w-3xl mx-auto shadow-lg">
          <h1 className="text-3xl font-bold mb-2">Termos de Uso</h1>
          <p className="text-sm text-muted-foreground mb-8">Última atualização: 19 de julho de 2026</p>

          <div className="space-y-6 text-sm leading-relaxed">
            <section>
              <p>
                Ao acessar e utilizar o <strong>Tools Help rAthena</strong>, você concorda com os
                termos abaixo. Se não concordar, por favor não utilize o site.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">1. Uso do site</h2>
              <p>
                O site oferece ferramentas, downloads e conteúdos voltados a administradores de
                servidores rAthena, para fins de estudo e desenvolvimento. Você concorda em usar o
                conteúdo de forma legal e responsável.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">2. Conta de usuário</h2>
              <p>
                Você é responsável por manter a confidencialidade da sua conta e senha, e por todas as
                atividades realizadas com ela. Contas podem ser suspensas em caso de uso indevido.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">3. Conteúdo e downloads</h2>
              <p>
                Os arquivos e ferramentas são disponibilizados &quot;como estão&quot;, sem garantias. O
                uso é por sua conta e risco. Alguns conteúdos podem ser exclusivos para apoiadores.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">4. Apoiadores</h2>
              <p>
                Contribuições de apoiadores ajudam a manter o projeto. Benefícios de apoiador estão
                sujeitos às condições informadas no momento da contribuição.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">5. Propriedade intelectual</h2>
              <p>
                Ragnarok Online e marcas relacionadas pertencem aos seus respectivos donos. Este site é
                um projeto independente feito pela e para a comunidade, sem vínculo oficial.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">6. Alterações</h2>
              <p>
                Estes termos podem ser atualizados a qualquer momento. O uso contínuo do site após
                mudanças significa que você aceita os novos termos.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">7. Contato</h2>
              <p>Dúvidas? Fale com a gente pelo Discord ou pela área de suporte do site.</p>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
