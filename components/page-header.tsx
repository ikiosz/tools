import { cn } from "@/lib/utils"
import type React from "react"

interface PageHeaderProps {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  icon?: React.ReactNode
  actions?: React.ReactNode
  align?: "left" | "center"
  className?: string
}

/** Cabeçalho padrão das páginas internas. */
export function PageHeader({ eyebrow, title, description, icon, actions, align = "left", className }: PageHeaderProps) {
  const centered = align === "center"
  return (
    <header
      className={cn(
        "flex flex-col gap-4 pb-8 pt-10 md:pt-14 animate-fade-up",
        centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("flex flex-col gap-3", centered && "items-center")}>
        {(eyebrow || icon) && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            {icon && (
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 [&_svg]:h-3.5 [&_svg]:w-3.5">
                {icon}
              </span>
            )}
            {eyebrow}
          </div>
        )}
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        {description && (
          <p className={cn("max-w-2xl text-base text-muted-foreground md:text-lg", centered && "mx-auto")}>{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  )
}
