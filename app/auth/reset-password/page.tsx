import type { Metadata } from "next"
import { Suspense } from "react"
import { ResetPasswordForm } from "@/components/auth/reset-password-form"

export const metadata: Metadata = {
  title: "Redefinir senha",
  description: "Crie uma nova senha para a sua conta do Tools Help rAthena.",
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen theme-gradient flex items-center justify-center px-4 py-12">
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  )
}
