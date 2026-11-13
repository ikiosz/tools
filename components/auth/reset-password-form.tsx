"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Loader2, KeyRound, ArrowLeft, AlertTriangle, CheckCircle2 } from "lucide-react"

export function ResetPasswordForm() {
  const router = useRouter()
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") || ""

  const [checking, setChecking] = useState(true)
  const [tokenError, setTokenError] = useState<string | null>(null)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [done, setDone] = useState(false)

  // Valida o token assim que a página carrega.
  useEffect(() => {
    if (!token) {
      setTokenError("Link inválido. Solicite uma nova recuperação de senha.")
      setChecking(false)
      return
    }
    fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.valid) setTokenError(data.message || "Link inválido.")
      })
      .catch(() => setTokenError("Não foi possível validar o link. Tente novamente."))
      .finally(() => setChecking(false))
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      toast({
        title: "Senhas não coincidem",
        description: "Verifique se as duas senhas são iguais.",
        variant: "destructive",
      })
      return
    }
    if (password.length < 6) {
      toast({
        title: "Senha muito curta",
        description: "A senha deve ter pelo menos 6 caracteres.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()

      if (data.success) {
        setDone(true)
        toast({ title: "Senha redefinida!", description: data.message })
        setTimeout(() => router.push("/auth/login"), 2500)
      } else {
        toast({
          title: "Não foi possível redefinir",
          description: data.message || "Tente novamente.",
          variant: "destructive",
        })
        // Se o token ficou inválido/expirado nesse meio tempo, bloqueia o form.
        if (res.status === 400) setTokenError(data.message)
      }
    } catch {
      toast({
        title: "Erro",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (checking) {
    return (
      <Card className="w-full border-border/80 bg-card/80 shadow-2xl shadow-black/10 backdrop-blur">
        <CardContent className="py-12 flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Validando link...</span>
        </CardContent>
      </Card>
    )
  }

  if (tokenError) {
    return (
      <Card className="w-full border-border/80 bg-card/80 shadow-2xl shadow-black/10 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-amber-500" /> Link inválido
          </CardTitle>
          <CardDescription>{tokenError}</CardDescription>
        </CardHeader>
        <CardFooter className="flex flex-col gap-2">
          <Button asChild className="w-full">
            <Link href="/auth/forgot-password">Solicitar novo link</Link>
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/auth/login">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para o login
            </Link>
          </Button>
        </CardFooter>
      </Card>
    )
  }

  if (done) {
    return (
      <Card className="w-full border-border/80 bg-card/80 shadow-2xl shadow-black/10 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-green-500" /> Tudo certo!
          </CardTitle>
          <CardDescription>
            Sua senha foi redefinida. Redirecionando para o login...
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild className="w-full">
            <Link href="/auth/login">Ir para o login agora</Link>
          </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card className="w-full border-border/80 bg-card/80 shadow-2xl shadow-black/10 backdrop-blur">
      <CardHeader>
        <CardTitle className="font-display text-2xl tracking-tight">Criar nova senha</CardTitle>
        <CardDescription>Escolha uma nova senha para a sua conta.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Nova senha</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...
              </>
            ) : (
              <>
                <KeyRound className="mr-2 h-4 w-4" /> Redefinir senha
              </>
            )}
          </Button>
        </form>
      </CardContent>
      <CardFooter>
        <Button asChild variant="ghost" className="w-full">
          <Link href="/auth/login">
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para o login
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
