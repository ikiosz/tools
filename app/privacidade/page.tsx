import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Política de Privacidade do Tools Help rAthena: como coletamos, usamos e protegemos seus dados, incluindo cookies e anúncios do Google.",
}

export default function PrivacidadePage() {
  return (
    <main className="min-h-screen theme-gradient">
      <div className="container mx-auto px-4 py-12">
        <div className="theme-card border rounded-lg p-8 max-w-3xl mx-auto shadow-lg">
          <h1 className="text-3xl font-bold mb-2">Política de Privacidade</h1>
          <p className="text-sm text-muted-foreground mb-8">Última atualização: 19 de julho de 2026</p>

          <div className="space-y-6 text-sm leading-relaxed">
            <section>
              <p>
                Esta Política de Privacidade descreve como o <strong>Tools Help rAthena</strong>{" "}
                (&quot;nós&quot;, &quot;nosso&quot; ou &quot;site&quot;) coleta, usa e protege as
                informações dos usuários que acessam <strong>helprathenabrasil.com.br</strong>. Ao usar
                o site, você concorda com as práticas descritas aqui.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">1. Informações que coletamos</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Dados de cadastro:</strong> nome, e-mail e, se você optar por entrar com
                  Discord, os dados públicos que o provedor compartilha (nome e e-mail).
                </li>
                <li>
                  <strong>Dados de uso:</strong> páginas visitadas, downloads realizados e estatísticas
                  de acesso, usados para melhorar o site.
                </li>
                <li>
                  <strong>Dados técnicos:</strong> endereço IP aproximado, tipo de dispositivo e
                  navegador, coletados de forma automática.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">2. Como usamos as informações</h2>
              <p>Utilizamos os dados para:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Permitir o login e o gerenciamento da sua conta;</li>
                <li>Disponibilizar as ferramentas, downloads e conteúdos do site;</li>
                <li>Gerar estatísticas de uso e melhorar a experiência;</li>
                <li>Identificar usuários apoiadores e liberar conteúdos exclusivos.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">3. Cookies e anúncios (Google AdSense)</h2>
              <p>
                Este site utiliza cookies para funcionamento e para exibição de anúncios. Trabalhamos
                com o <strong>Google AdSense</strong>, um serviço de anúncios do Google.
              </p>
              <ul className="list-disc pl-5 space-y-1 mt-2">
                <li>
                  O Google, como fornecedor terceirizado, utiliza cookies para exibir anúncios com base
                  em visitas anteriores do usuário a este e a outros sites.
                </li>
                <li>
                  O uso de cookies de publicidade permite ao Google e aos seus parceiros exibir anúncios
                  mais relevantes.
                </li>
                <li>
                  Você pode desativar a publicidade personalizada acessando as{" "}
                  <a
                    href="https://www.google.com/settings/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    Configurações de anúncios do Google
                  </a>
                  .
                </li>
                <li>
                  Para mais informações sobre como o Google usa os dados, consulte a{" "}
                  <a
                    href="https://policies.google.com/technologies/partner-sites"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    política de privacidade do Google
                  </a>
                  .
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">4. Compartilhamento de dados</h2>
              <p>
                Não vendemos seus dados pessoais. As informações podem ser compartilhadas apenas com
                serviços necessários para o funcionamento do site (como provedores de login e de
                publicidade) ou quando exigido por lei.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">5. Segurança</h2>
              <p>
                As senhas são armazenadas de forma criptografada e adotamos medidas para proteger seus
                dados. Ainda assim, nenhum sistema é 100% seguro, e recomendamos o uso de senhas fortes.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">6. Seus direitos</h2>
              <p>
                Você pode solicitar a correção ou exclusão dos seus dados a qualquer momento, entrando
                em contato conosco pelo nosso Discord ou abrindo um ticket de suporte.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">7. Alterações nesta política</h2>
              <p>
                Podemos atualizar esta Política de Privacidade periodicamente. A data da última
                atualização está indicada no topo desta página.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-2">8. Contato</h2>
              <p>
                Em caso de dúvidas sobre esta política, entre em contato pelo nosso servidor no Discord
                ou pela área de suporte do site.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
