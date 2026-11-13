"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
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
import { Loader2, Mail, ArrowLeft, CheckCircle2 } from "lucide-react"

export function ForgotPasswordForm() {
  const { toast } = useToast()
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()

      // A API sempre responde de forma genérica (não revela se o e-mail existe).
      setSent(true)
      toast({
        title: "Verifique seu e-mail",
        description: data.message || "Se este e-mail estiver cadastrado, enviamos um link de recuperação.",
      })
    } catch {
      toast({
        title: "Erro",
        description: "Não foi possível enviar o pedido. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (sent) {
    return (
      <Card className="w-full border-border/80 bg-card/80 shadow-2xl shadow-black/10 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-green-500" /> E-mail enviado
          </CardTitle>
          <CardDescription>
            Se <strong>{email}</strong> estiver cadastrado, você vai receber um link para redefinir a
            senha em instantes. Confira também a caixa de spam.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>O link expira em 60 minutos. Não recebeu?</p>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setSent(false)}
          >
            Tentar com outro e-mail
          </Button>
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

  return (
    <Card className="w-full border-border/80 bg-card/80 shadow-2xl shadow-black/10 backdrop-blur">
      <CardHeader>
        <CardTitle className="font-display text-2xl tracking-tight">Recuperar senha</CardTitle>
        <CardDescription>
          Digite o e-mail da sua conta e enviaremos um link para você criar uma nova senha.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enviando...
              </>
            ) : (
              <>
                <Mail className="mr-2 h-4 w-4" /> Enviar link de recuperação
              </>
            )}
          </Button>
        </form>

        <p className="mt-4 text-xs text-muted-foreground text-center">
          Entrou com o Discord? Você não tem senha — é só usar o botão{" "}
          <span className="font-medium">&quot;Entrar com Discord&quot;</span> na tela de login.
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
  )
}
