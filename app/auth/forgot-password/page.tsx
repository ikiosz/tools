import type { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LifeBuoy, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Recuperar senha",
  description: "Recupere o acesso à sua conta do Tools Help rAthena.",
}

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen theme-gradient flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">Recuperar senha</CardTitle>
          <CardDescription>Esqueceu sua senha? A gente te ajuda a recuperar o acesso.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-start gap-3 rounded-lg border p-4">
            <LifeBuoy className="h-5 w-5 mt-0.5 text-primary shrink-0" />
            <div>
              <p className="font-medium">Recuperação pelo suporte</p>
              <p className="text-muted-foreground mt-1">
                Para redefinir sua senha com segurança, entre no nosso Discord e abra um ticket de
                suporte informando o e-mail da sua conta. Nossa equipe te ajuda a recuperar o acesso.
              </p>
            </div>
          </div>

          <Button asChild className="w-full bg-[#5865F2] hover:bg-[#4752C4] text-white">
            <a href="https://discord.gg/UNKKhdqyHx" target="_blank" rel="noopener noreferrer">
              Abrir ticket no Discord
            </a>
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            Dica: se você entrou com o Discord, não precisa de senha — é só usar o botão
            &quot;Entrar com Discord&quot; na tela de login.
          </p>
        </CardContent>
        <CardFooter>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/auth/login">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para o login
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
