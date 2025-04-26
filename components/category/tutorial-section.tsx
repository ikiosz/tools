"use client"

import { Card, CardContent } from "@/components/ui/card"
import Image from "next/image"
import { useTheme } from "@/components/theme-provider"

export function TutorialSection() {
  const { theme } = useTheme()
  const poringImage = theme === "light" ? "/poringlight.gif" : "/poring-construction.gif"

  return (
    <Card className="w-full">
      <CardContent className="flex flex-col items-center justify-center py-12">
        <h2 className="text-3xl font-bold mb-6">PÁGINA EM CONSTRUÇÃO</h2>
        <div className="relative w-64 h-64 mb-8">
          <Image src={poringImage || "/placeholder.svg"} alt="Poring construindo" fill className="object-contain" />
        </div>
        <p className="text-center text-lg text-muted-foreground">
          Estamos trabalhando para trazer tutoriais incríveis em breve!
        </p>
      </CardContent>
    </Card>
  )
}
