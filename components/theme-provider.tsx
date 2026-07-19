"use client"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import type React from "react"

import { useTheme as useNextTheme } from "next-themes"

interface ThemeProviderProps {
  children: React.ReactNode
  [key: string]: any
}

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}

export function useTheme() {
  return useNextTheme()
}
