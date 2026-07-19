import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"

// Guard no servidor para toda a área /admin.
// Bloqueia o acesso antes de qualquer página renderizar ou consultar o banco.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) {
    redirect("/auth/login")
  }

  if ((session.user as any).role !== "admin") {
    redirect("/")
  }

  return <>{children}</>
}
