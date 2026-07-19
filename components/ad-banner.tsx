"use client"

import { useEffect } from "react"
import { ADSENSE_CLIENT } from "@/lib/adsense"

declare global {
  interface Window {
    adsbygoogle: any[]
  }
}

interface AdBannerProps {
  /** ID do bloco de anúncio criado no painel do AdSense (data-ad-slot) */
  slot: string
  /** Formato do anúncio. "auto" é responsivo (recomendado). */
  format?: string
  /** Ocupar a largura total do container */
  responsive?: boolean
  className?: string
  style?: React.CSSProperties
}

/**
 * Bloco de anúncio do Google AdSense reutilizável.
 *
 * Uso:
 *   <AdBanner slot="1234567890" />
 *
 * O `slot` você pega em: AdSense > Anúncios > Por bloco de anúncios >
 * criar um bloco de "Display" > copiar o data-ad-slot.
 */
export function AdBanner({ slot, format = "auto", responsive = true, className, style }: AdBannerProps) {
  useEffect(() => {
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch (e) {
      // Em desenvolvimento ou sem aprovação, o AdSense pode não carregar — ignora.
    }
  }, [])

  return (
    <ins
      className={`adsbygoogle ${className || ""}`}
      style={{ display: "block", ...style }}
      data-ad-client={ADSENSE_CLIENT}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive={responsive ? "true" : "false"}
    />
  )
}
