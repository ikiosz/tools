import type { Metadata } from "next"
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"

export const metadata: Metadata = {
  title: "Recuperar senha",
  description: "Recupere o acesso à sua conta do Tools Help rAthena.",
}

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen theme-gradient flex items-center justify-center px-4 py-12">
      <ForgotPasswordForm />
    </main>
  )
}
