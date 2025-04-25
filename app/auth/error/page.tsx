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

  useEffect(() => {
    const error = searchParams.get("error")

    if (error === "OAuthSignin") {
      setErrorMessage("Ocorreu um erro ao iniciar o processo de autenticação.")
    } else if (error === "OAuthCallback") {
      setErrorMessage("Ocorreu um erro durante o retorno da autenticação.")
    } else if (error === "OAuthCreateAccount") {
      setErrorMessage("Não foi possível criar uma conta vinculada ao provedor de autenticação.")
    } else if (error === "EmailCreateAccount") {
      setErrorMessage("Não foi possível criar uma conta usando o e-mail fornecido.")
    } else if (error === "Callback") {
      setErrorMessage("Ocorreu um erro durante o retorno da autenticação.")
    } else if (error === "AccessDenied") {
      setErrorMessage("Acesso negado. Você não tem permissão para acessar este recurso.")
    } else if (error === "Configuration") {
      setErrorMessage("Ocorreu um erro na configuração da autenticação.")
    } else {
      setErrorMessage("Ocorreu um erro durante a autenticação.")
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
          <p className="text-sm text-gray-600">
            Isso pode ter ocorrido devido a um problema temporário com o provedor de autenticação ou com as
            configurações do aplicativo.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button asChild className="w-full">
            <Link href="/auth/login">Tentar novamente</Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/">Voltar para a página inicial</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}