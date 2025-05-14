"use client"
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
import { CreditCard, Crown, File, LogIn, LogOut, Menu, Settings, User, UserPlus } from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import { useTheme } from "next-themes"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import LanguageSwitcher from "./language-switcher"

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { data: session, status } = useSession()
  const { theme } = useTheme()
  const [logoSrc, setLogoSrc] = useState("/logo-light.png")
  const { t } = useTranslation()

  useEffect(() => {
    setLogoSrc(theme === "dark" ? "/logo-new.png" : "/logo-light.png")
  }, [theme])

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push("/")
  }

  if (status === "loading") {
    return (
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="flex h-14 items-center px-4">
          <div className="h-8 w-36 rounded-md bg-muted animate-pulse" />
        </div>
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="flex h-14 items-center justify-between px-6">
        {/* Left side - Logo */}
        <div className="flex items-center w-1/4">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src={logoSrc || "/placeholder.svg"}
              alt={t("Navbar.logoAlt")}
              width={28}
              height={28}
              className="rounded-md"
            />
            <span className="text-lg font-bold">{t("Navbar.title")}</span>
          </Link>
        </div>

        {/* Center - Navigation */}
        <div className="hidden md:flex items-center justify-center w-2/4">
          <nav className="flex space-x-8">
            <Link
              href="/"
              className={`text-sm font-medium ${
                pathname === "/" ? "text-primary" : "text-muted-foreground hover:text-foreground"
              } transition-colors`}
            >
              {t("Navbar.home")}
            </Link>
            <Link
              href="/plans"
              className={`text-sm font-medium ${
                pathname === "/plans" ? "text-primary" : "text-muted-foreground hover:text-foreground"
              } transition-colors`}
            >
              {t("Navbar.support")}
            </Link>
            <Link
              href="/about"
              className={`text-sm font-medium ${
                pathname === "/about" ? "text-primary" : "text-muted-foreground hover:text-foreground"
              } transition-colors`}
            >
              {t("Navbar.about")}
            </Link>
            <Link
              href="/changelog"
              className={`text-sm font-medium ${
                pathname === "/changelog" ? "text-primary" : "text-muted-foreground hover:text-foreground"
              } transition-colors`}
            >
              {t("Navbar.changelog")}
            </Link>
          </nav>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center space-x-2 w-1/4 justify-end">
          <Link
            href="https://discord.gg/UNKKhdqyHx"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 w-9 p-0"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.02.06.02.09.01 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12z" />
            </svg>
            <span className="sr-only">Discord</span>
          </Link>
          <LanguageSwitcher />
          <ModeToggle />

          {session?.user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-2 h-9">
                  <User className="h-4 w-4" />
                  <span className="hidden md:inline">{session.user.name}</span>
                  {session.user.is_premium && <Crown className="h-3 w-3 text-yellow-500" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{t("Navbar.myAccount")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => router.push("/profile")} className="cursor-pointer">
                    <User className="h-4 w-4 mr-2" /> {t("Navbar.profile")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/settings")} className="cursor-pointer">
                    <Settings className="h-4 w-4 mr-2" /> {t("Navbar.settings")}
                  </DropdownMenuItem>

                  {!session.user.is_premium && (
                    <DropdownMenuItem onClick={() => router.push("/plans")} className="cursor-pointer">
                      <CreditCard className="h-4 w-4 mr-2" /> {t("Navbar.becomeSupporter")}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                {session.user.role === "admin" && (
                  <>
                    <DropdownMenuLabel>{t("Navbar.administration")}</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => router.push("/admin/dashboard")} className="cursor-pointer">
                      {t("Navbar.adminPanel")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                  <LogOut className="h-4 w-4 mr-2" /> {t("Navbar.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={() => router.push("/auth/login")} className="h-9">
                <LogIn className="h-4 w-4 mr-2" /> {t("Navbar.login")}
              </Button>
              <Button size="sm" onClick={() => router.push("/auth/register")} className="h-9">
                <UserPlus className="h-4 w-4 mr-2" /> {t("Navbar.register")}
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

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background">
          <div className="py-4 space-y-4 px-6">
            <nav className="flex flex-col space-y-4">
              <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
                {t("Navbar.home")}
              </Link>
              <Link
                href="/plans"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {t("Navbar.support")}
              </Link>
              <Link
                href="/about"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {t("Navbar.about")}
              </Link>
              <Link
                href="/changelog"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {t("Navbar.changelog")}
              </Link>
              <Link
                href="https://discord.gg/UNKKhdqyHx"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4 mr-2"
                >
                  <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.02.06.02.09.01 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12z" />
                </svg>
                Discord
              </Link>
            </nav>

            {session?.user ? (
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/profile")}>
                  <User className="h-4 w-4 mr-2" /> {t("Navbar.profile")}
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/settings")}>
                  <Settings className="h-4 w-4 mr-2" /> {t("Navbar.settings")}
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => router.push("/files")}>
                  <File className="h-4 w-4 mr-2" /> {t("Navbar.files")}
                </Button>
                {session.user.role === "admin" && (
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push("/admin/dashboard")}
                  >
                    {t("Navbar.adminPanel")}
                  </Button>
                )}
                <Button variant="outline" className="w-full justify-start" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" /> {t("Navbar.logout")}
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Button variant="outline" className="w-full" onClick={() => router.push("/auth/login")}>
                  <LogIn className="h-4 w-4 mr-2" /> {t("Navbar.login")}
                </Button>
                <Button className="w-full" onClick={() => router.push("/auth/register")}>
                  <UserPlus className="h-4 w-4 mr-2" /> {t("Navbar.register")}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
