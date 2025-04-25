"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle } from "lucide-react"

export default function AuthError() {
  const searchParams = useSearchParams()
  const [errorMessage, setErrorMessage] = useState<string>("")
  const [errorDetails, setErrorDetails] = useState<string>("")
  const [errorCode, setErrorCode] = useState<string>("")

  useEffect(() => {
    const error = searchParams.get("error")
    setErrorCode(error || "unknown")

    if (error === "OAuthSignin") {
      setErrorMessage("Ocorreu um erro ao iniciar o processo de autenticação.")
      setErrorDetails("Isso pode ser causado por configurações incorretas no provedor OAuth ou problemas de rede.")
    } else if (error === "OAuthCallback") {
      setErrorMessage("Ocorreu um erro durante o retorno da autenticação.")
      setErrorDetails("Verifique se as URLs de redirecionamento estão configuradas corretamente no provedor OAuth.")
    } else if (error === "OAuthCreateAccount") {
      setErrorMessage("Não foi possível criar uma conta vinculada ao provedor de autenticação.")
      setErrorDetails("Pode haver um problema com as permissões ou com o escopo solicitado.")
    } else if (error === "EmailCreateAccount") {
      setErrorMessage("Não foi possível criar uma conta usando o e-mail fornecido.")
      setErrorDetails("O e-mail pode já estar em uso ou há um problema com o provedor de e-mail.")
    } else if (error === "Callback") {
      setErrorMessage("Ocorreu um erro durante o retorno da autenticação.")
      setErrorDetails(
        "Verifique se as URLs de redirecionamento estão configuradas corretamente e se o NEXTAUTH_URL está definido.",
      )
    } else if (error === "AccessDenied") {
      setErrorMessage("Acesso negado. Você não tem permissão para acessar este recurso.")
      setErrorDetails("O provedor de autenticação negou acesso ou você não tem as permissões necessárias.")
    } else if (error === "Configuration") {
      setErrorMessage("Ocorreu um erro na configuração da autenticação.")
      setErrorDetails("Verifique se todas as variáveis de ambiente necessárias estão configuradas corretamente.")
    } else {
      setErrorMessage("Ocorreu um erro durante a autenticação.")
      setErrorDetails("Erro não especificado. Verifique os logs do servidor para mais informações.")
    }
  }, [searchParams])

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2 text-red-600">
            <AlertCircle className="h-6 w-6" />
            <CardTitle>Erro de Autenticação</CardTitle>
          </div>
          <CardDescription>Ocorreu um problema durante o processo de autenticação.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-700 mb-4">{errorMessage}</p>
          <p className="text-sm text-gray-600 mb-4">{errorDetails}</p>
          <div className="bg-gray-100 p-3 rounded-md">
            <p className="text-xs font-mono">Código de erro: {errorCode}</p>
            <p className="text-xs text-gray-500 mt-1">Use este código ao relatar o problema para o suporte.</p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button asChild className="w-full">
            <Link href="/auth/login">Tentar novamente</Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/">Voltar para a página inicial</Link>
          </Button>
          <Button asChild variant="link" className="w-full">
            <Link href="/auth/debug">Ver diagnóstico</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}