import { BrandMark } from "@/components/brand"
import Link from "next/link"
import type React from "react"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="container flex flex-1 flex-col items-center justify-center py-12 md:py-20">
      <Link href="/" className="mb-8 flex flex-col items-center gap-3" aria-label="Voltar ao início">
        <BrandMark className="h-12 w-12 rounded-xl" iconClassName="h-6 w-6" />
      </Link>
      <div className="w-full max-w-md animate-fade-up">{children}</div>
    </main>
  )
}
