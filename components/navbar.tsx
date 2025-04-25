"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu"
import { Crown, LogIn, LogOut, Menu, User, UserPlus, Settings, CreditCard, History, File } from "lucide-react"
import { useTheme } from "next-themes"

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const { theme } = useTheme()
  const [logoSrc, setLogoSrc] = useState("/logo-light.png") // Default to light logo

  // Check if user is logged in
  useEffect(() => {
    const userJson = localStorage.getItem("user")
    if (userJson) {
      setUser(JSON.parse(userJson))
    }
  }, [])

  useEffect(() => {
    // Update logo source after component has mounted
    setLogoSrc(theme === "dark" ? "/logo-new.png" : "/logo-light.png")
  }, [theme])

  const handleLogout = () => {
    localStorage.removeItem("user")
    setUser(null)
    router.push("/")
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src={logoSrc || "/placeholder.svg"}
              alt="Tools Help rAthena Logo"
              width={40}
              height={40}
              className="rounded-md"
            />
            <span className="text-xl font-bold">Tools Help rAthena</span>
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <nav className="hidden md:flex gap-6">
            <Link
              href="/"
              className={`text-sm font-medium ${pathname === "/" ? "text-primary" : "text-muted-foreground hover:text-foreground"} transition-colors`}
            >
              Home
            </Link>
            <Link
              href="/plans"
              className={`text-sm font-medium ${pathname === "/plans" ? "text-primary" : "text-muted-foreground hover:text-foreground"} transition-colors`}
            >
              Apoiar
            </Link>
            <Link
              href="/about"
              className={`text-sm font-medium ${pathname === "/about" ? "text-primary" : "text-muted-foreground hover:text-foreground"} transition-colors`}
            >
              Sobre
            </Link>
          </nav>
          <ModeToggle />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="hidden md:inline">{user.name}</span>
                  {user.isPremium && <Crown className="h-3 w-3 text-yellow-500" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => router.push("/profile")}>
                    <User className="h-4 w-4 mr-2" /> Perfil
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/settings")}>
                    <Settings className="h-4 w-4 mr-2" /> Configurações
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/history")}>
                    <History className="h-4 w-4 mr-2" /> Histórico
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/files")}>
                    <File className="h-4 w-4 mr-2" /> Arquivos
                  </DropdownMenuItem>
                  {!user.isPremium && (
                    <DropdownMenuItem onClick={() => router.push("/plans")}>
                      <CreditCard className="h-4 w-4 mr-2" /> Tornar-se Apoiador
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                {user.role === "admin" && (
                  <>
                    <DropdownMenuLabel>Administração</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => router.push("/admin/dashboard")}>
                      Painel de Administração
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" /> Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden md:flex gap-2">
              <Button variant="outline" onClick={() => router.push("/auth/login")}>
                <LogIn className="h-4 w-4 mr-2" /> Login
              </Button>
              <Button onClick={() => router.push("/auth/register")}>
                <UserPlus className="h-4 w-4 mr-2" /> Registrar
              </Button>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Menu móvel */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background">
          <div className="container py-4 space-y-4">
            <nav className="flex flex-col space-y-4">
              <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
                Home
              </Link>
              <Link
                href="/plans"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Apoiar
              </Link>
              <Link
                href="/about"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Sobre
              </Link>
            </nav>

            {user ? (
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/profile")}>
                  <User className="h-4 w-4 mr-2" /> Perfil
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/settings")}>
                  <Settings className="h-4 w-4 mr-2" /> Configurações
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/files")}>
                  <File className="h-4 w-4 mr-2" /> Arquivos
                </Button>
                {user.role === "admin" && (
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push("/admin/dashboard")}
                  >
                    Painel de Administração
                  </Button>
                )}
                <Button variant="outline" className="w-full justify-start" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" /> Sair
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Button variant="outline" className="w-full" onClick={() => router.push("/auth/login")}>
                  <LogIn className="h-4 w-4 mr-2" /> Login
                </Button>
                <Button className="w-full" onClick={() => router.push("/auth/register")}>
                  <UserPlus className="h-4 w-4 mr-2" /> Registrar
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
