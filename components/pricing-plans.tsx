"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, X, Zap } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function PricingPlans() {
  const router = useRouter()
  const { toast } = useToast()
  const [isYearly, setIsYearly] = useState(false)

  const handleSubscribe = (plan: string) => {
    // Verificar se o usuário está logado
    // Verificar se o usuário está logado
    const userJson = localStorage.getItem("user")

    if (!userJson) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para assinar um plano.",
        variant: "destructive",
      })
      router.push("/auth/login")
      return
    }

    // Simular assinatura
    toast({
      title: "Assinatura iniciada",
      description: `Você selecionou o plano ${plan}. Em um ambiente real, você seria redirecionado para o checkout.`,
    })

    // Atualizar usuário para premium (simulação)
    const user = JSON.parse(userJson)
    user.isPremium = true
    localStorage.setItem("user", JSON.stringify(user))

    // Redirecionar para o dashboard
    router.push("/dashboard")
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-center mb-8">
        <div className="bg-slate-800 p-1 rounded-full">
          <div className="flex">
            <button
              onClick={() => setIsYearly(false)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                !isYearly ? "bg-blue-600 text-white" : "text-gray-400"
              }`}
            >
              Mensal
            </button>
            <button
              onClick={() => setIsYearly(true)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                isYearly ? "bg-blue-600 text-white" : "text-gray-400"
              }`}
            >
              Anual <span className="text-xs opacity-75">(2 meses grátis)</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Plano Free */}
        <Card className="border-slate-700 bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-xl">Free</CardTitle>
            <CardDescription>Para usuários casuais</CardDescription>
            <div className="mt-4">
              <span className="text-3xl font-bold">R$ 0</span>
              <span className="text-muted-foreground">/mês</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Acesso a ferramentas básicas</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Geração de scripts simples</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Visualização de sprites</span>
              </li>
              <li className="flex items-center">
                <X className="h-5 w-5 text-red-500 mr-2" />
                <span className="text-muted-foreground">Assistente de IA</span>
              </li>
              <li className="flex items-center">
                <X className="h-5 w-5 text-red-500 mr-2" />
                <span className="text-muted-foreground">Ferramentas avançadas</span>
              </li>
              <li className="flex items-center">
                <X className="h-5 w-5 text-red-500 mr-2" />
                <span className="text-muted-foreground">Suporte prioritário</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" onClick={() => router.push("/auth/register")}>
              Começar Grátis
            </Button>
          </CardFooter>
        </Card>

        {/* Plano Pro */}
        <Card className="border-blue-600 bg-slate-800/50 relative">
          <div className="absolute -top-3 left-0 right-0 flex justify-center">
            <Badge className="bg-blue-600 text-white border-none">Mais Popular</Badge>
          </div>
          <CardHeader>
            <CardTitle className="text-xl">Pro</CardTitle>
            <CardDescription>Para administradores de servidores</CardDescription>
            <div className="mt-4">
              <span className="text-3xl font-bold">{isYearly ? "R$ 29,90" : "R$ 39,90"}</span>
              <span className="text-muted-foreground">/{isYearly ? "mês" : "mês"}</span>
              {isYearly && <p className="text-sm text-green-500 mt-1">Economize R$ 120 por ano</p>}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Tudo do plano Free</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Assistente de IA para scripts</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Ferramentas avançadas</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Exportação em lote</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Suporte por email</span>
              </li>
              <li className="flex items-center">
                <X className="h-5 w-5 text-red-500 mr-2" />
                <span className="text-muted-foreground">Suporte prioritário</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={() => handleSubscribe("Pro")}>
              <Zap className="h-4 w-4 mr-2" /> Assinar Pro
            </Button>
          </CardFooter>
        </Card>

        {/* Plano Enterprise */}
        <Card className="border-slate-700 bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-xl">Enterprise</CardTitle>
            <CardDescription>Para grandes servidores</CardDescription>
            <div className="mt-4">
              <span className="text-3xl font-bold">{isYearly ? "R$ 79,90" : "R$ 99,90"}</span>
              <span className="text-muted-foreground">/{isYearly ? "mês" : "mês"}</span>
              {isYearly && <p className="text-sm text-green-500 mt-1">Economize R$ 240 por ano</p>}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Tudo do plano Pro</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>IA avançada para scripts complexos</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Ferramentas exclusivas</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Acesso antecipado a novidades</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Suporte prioritário</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-2" />
                <span>Consultoria personalizada</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" onClick={() => handleSubscribe("Enterprise")}>
              Contatar Vendas
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="mt-12 text-center">
        <h3 className="text-xl font-medium mb-4">Perguntas Frequentes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto text-left">
          <div>
            <h4 className="font-medium mb-2">Posso cancelar a qualquer momento?</h4>
            <p className="text-muted-foreground">
              Sim, você pode cancelar sua assinatura a qualquer momento sem taxas adicionais.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-2">Como funciona o assistente de IA?</h4>
            <p className="text-muted-foreground">
              O assistente de IA ajuda a criar scripts complexos, sugerindo melhorias e corrigindo erros
              automaticamente.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-2">Quais são as formas de pagamento?</h4>
            <p className="text-muted-foreground">
              Aceitamos cartões de crédito, PayPal e PIX para pagamentos mensais ou anuais.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-2">Posso mudar de plano depois?</h4>
            <p className="text-muted-foreground">
              Sim, você pode fazer upgrade ou downgrade do seu plano a qualquer momento, com ajuste proporcional de
              valores.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
