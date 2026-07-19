import type { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Erro de autenticação",
  robots: { index: false },
}

// Mensagens amigáveis para os códigos de erro do NextAuth
const MENSAGENS: Record<string, string> = {
  Configuration:
    "Erro de configuração no servidor. Provavelmente falta uma variável de ambiente (DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET ou AUTH_SECRET) ou a URL de callback está incorreta.",
  AccessDenied:
    "Acesso negado. O provedor pode não ter liberado seu e-mail, ou o login foi recusado.",
  Verification: "O link de verificação expirou ou já foi usado.",
  OAuthSignin: "Não foi possível iniciar o login com o provedor. Verifique as credenciais do app.",
  OAuthCallback:
    "Falha ao processar a resposta do provedor. Geralmente é a URL de redirecionamento (callback) que não está cadastrada corretamente no Discord.",
  OAuthCreateAccount: "Não foi possível criar a conta a partir do provedor.",
  OAuthAccountNotLinked:
    "Este e-mail já está cadastrado com outro método de login. Entre com o método usado originalmente.",
  Callback: "Erro ao retornar do provedor de login.",
  default: "Ocorreu um erro durante a autenticação.",
}

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const codigo = error || "default"
  const mensagem = MENSAGENS[codigo] || MENSAGENS.default

  return (
    <main className="min-h-screen theme-gradient flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-amber-500 shrink-0" />
            <CardTitle className="text-2xl">Erro no login</CardTitle>
          </div>
          <CardDescription>Não foi possível concluir a autenticação.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p className="text-muted-foreground">{mensagem}</p>
          <div className="rounded-lg border bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">Código do erro:</p>
            <p className="font-mono text-sm">{codigo}</p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button asChild className="w-full">
            <Link href="/auth/login">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar e tentar de novo
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
