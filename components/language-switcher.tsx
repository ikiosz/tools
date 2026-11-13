"use client"

import { Check, Languages } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "./ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu"

const LANGS = [
  { code: "pt-BR", key: "Language.portuguese", short: "PT" },
  { code: "en", key: "Language.english", short: "EN" },
  { code: "es", key: "Language.spanish", short: "ES" },
]

function LanguageSwitcher() {
  const { i18n, t } = useTranslation()
  const current = i18n.resolvedLanguage || i18n.language

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={t("Navbar.language")}>
          <Languages className="h-[18px] w-[18px]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {LANGS.map((lang) => (
          <DropdownMenuItem key={lang.code} onClick={() => i18n.changeLanguage(lang.code)} className="cursor-pointer">
            <span className="mr-2 w-6 text-xs font-semibold text-muted-foreground">{lang.short}</span>
            {t(lang.key)}
            {current === lang.code && <Check className="ml-auto h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default LanguageSwitcher
