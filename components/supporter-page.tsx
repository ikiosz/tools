"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, DiscIcon } from "lucide-react"
import Link from "next/link"

export function SupporterPage() {
  const router = useRouter()

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="border-primary/40 bg-card/70 shadow-xl shadow-primary/5">
        <CardHeader className="text-center">
          <Badge className="mx-auto mb-2 border-none bg-brand text-white">Comunidade</Badge>
          <CardTitle className="text-2xl">Junte-se aos Apoiadores</CardTitle>
          <CardDescription className="text-lg">
            Apoie o desenvolvimento do Tools Help rAthena e tenha acesso a conteúdo exclusivo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                <div>
                  <h3 className="font-medium">Acesso a arquivos exclusivos</h3>
                  <p className="text-sm text-muted-foreground">Scripts premium, mapas personalizados e muito mais</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                <div>
                  <h3 className="font-medium">Suporte prioritário</h3>
                  <p className="text-sm text-muted-foreground">Receba ajuda direta da nossa equipe</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start">
                <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                <div>
                  <h3 className="font-medium">Acesso antecipado</h3>
                  <p className="text-sm text-muted-foreground">Seja o primeiro a testar novas ferramentas</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-lg text-center border">
            <h3 className="text-xl font-medium mb-4">Como se tornar um apoiador?</h3>
            <p className="mb-6">
              Entre para o nosso servidor Discord e saiba como apoiar o projeto e desbloquear todos os benefícios
              exclusivos.
            </p>

            <Link href="https://discord.gg/UNKKhdqyHx" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="flex items-center gap-2">
                <DiscIcon className="h-5 w-5" />
                <span>Entrar no Discord</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
