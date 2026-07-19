import type { MetadataRoute } from "next"

const SITE_URL = "https://www.helprathenabrasil.com.br"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Não indexar áreas internas/privadas
        disallow: ["/admin", "/api", "/profile", "/settings", "/auth"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
