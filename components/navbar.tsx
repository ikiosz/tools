"use client"

import { BrandLogo, DISCORD_URL, DiscordIcon } from "@/components/brand"
import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { ChevronDown, Crown, LayoutDashboard, LogIn, LogOut, Menu, Settings, Sparkles, User } from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import LanguageSwitcher from "./language-switcher"

const NAV_LINKS = [
  { href: "/", key: "Navbar.home" },
  { href: "/tutorial", key: "Navbar.tutorials" },
  { href: "/changelog", key: "Navbar.changelog" },
  { href: "/about", key: "Navbar.about" },
] as const

function initials(name?: string | null) {
  if (!name) return "?"
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("")
}

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { data: session, status } = useSession()
  const { t } = useTranslation()
  const user = session?.user

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Fecha o menu mobile ao trocar de página
  useEffect(() => setMobileOpen(false), [pathname])

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push("/")
    router.refresh()
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname?.startsWith(href))

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b transition-colors duration-200",
        scrolled ? "border-border bg-background/80 backdrop-blur-xl" : "border-transparent bg-background/40 backdrop-blur-md",
      )}
    >
      <div className="container flex h-16 items-center gap-6">
        <BrandLogo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
              )}
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <Button variant="ghost" size="icon" asChild className="hidden h-9 w-9 sm:inline-flex">
            <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" aria-label="Discord">
              <DiscordIcon className="h-[18px] w-[18px]" />
            </a>
          </Button>
          <LanguageSwitcher />
          <ModeToggle />

          <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

          {status === "loading" ? (
            <div className="hidden h-9 w-28 animate-pulse rounded-md bg-muted sm:block" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hidden items-center gap-2 rounded-full border bg-card/60 py-1 pl-1 pr-2.5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                    {initials(user.name)}
                  </span>
                  <span className="max-w-[120px] truncate">{user.name}</span>
                  {user.is_premium && <Crown className="h-3.5 w-3.5 text-amber-500" />}
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="truncate text-sm font-semibold">{user.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => router.push("/profile")} className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" /> {t("Navbar.profile")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/settings")} className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" /> {t("Navbar.settings")}
                  </DropdownMenuItem>
                  {!user.is_premium && (
                    <DropdownMenuItem onClick={() => router.push("/plans")} className="cursor-pointer">
                      <Sparkles className="mr-2 h-4 w-4 text-amber-500" /> {t("Navbar.becomeSupporter")}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
                {user.role === "admin" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => router.push("/admin/dashboard")} className="cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4" /> {t("Navbar.adminPanel")}
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" /> {t("Navbar.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/auth/login">{t("Navbar.login")}</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/auth/register">{t("Navbar.register")}</Link>
              </Button>
            </div>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 md:hidden" aria-label={t("Navbar.mobileMenu")}>
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex w-[300px] flex-col gap-6 sm:w-[340px]">
              <SheetHeader className="text-left">
                <SheetTitle asChild>
                  <div>
                    <BrandLogo onClick={() => setMobileOpen(false)} />
                  </div>
                </SheetTitle>
              </SheetHeader>

              {user && (
                <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                      {user.name}
                      {user.is_premium && <Crown className="h-3.5 w-3.5 text-amber-500" />}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              )}

              <nav className="flex flex-col gap-1" aria-label="Menu mobile">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive(link.href) ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                    )}
                  >
                    {t(link.key)}
                  </Link>
                ))}
                {user && (
                  <>
                    <div className="my-2 h-px bg-border" />
                    <Link href="/profile" className="flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent/60 hover:text-foreground">
                      <User className="mr-2 h-4 w-4" /> {t("Navbar.profile")}
                    </Link>
                    <Link href="/settings" className="flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent/60 hover:text-foreground">
                      <Settings className="mr-2 h-4 w-4" /> {t("Navbar.settings")}
                    </Link>
                    {!user.is_premium && (
                      <Link href="/plans" className="flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent/60 hover:text-foreground">
                        <Sparkles className="mr-2 h-4 w-4 text-amber-500" /> {t("Navbar.becomeSupporter")}
                      </Link>
                    )}
                    {user.role === "admin" && (
                      <Link href="/admin/dashboard" className="flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent/60 hover:text-foreground">
                        <LayoutDashboard className="mr-2 h-4 w-4" /> {t("Navbar.adminPanel")}
                      </Link>
                    )}
                  </>
                )}
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                >
                  <DiscordIcon className="mr-2 h-4 w-4" /> Discord
                </a>
              </nav>

              <div className="mt-auto flex flex-col gap-2">
                {user ? (
                  <Button variant="outline" className="w-full" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" /> {t("Navbar.logout")}
                  </Button>
                ) : (
                  <>
                    <Button asChild className="w-full">
                      <Link href="/auth/register">{t("Navbar.register")}</Link>
                    </Button>
                    <Button variant="outline" asChild className="w-full">
                      <Link href="/auth/login">
                        <LogIn className="h-4 w-4" /> {t("Navbar.login")}
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
