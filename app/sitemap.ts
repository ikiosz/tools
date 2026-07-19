import type { MetadataRoute } from "next"

const SITE_URL = "https://www.helprathenabrasil.com.br"

export default function sitemap(): MetadataRoute.Sitemap {
  const rotas = [
    "", // home
    "/about",
    "/files",
    "/tutorial",
    "/plans",
    "/changelog",
    "/suggestions",
    "/privacidade",
    "/termos",
  ]

  return rotas.map((rota) => ({
    url: `${SITE_URL}${rota}`,
    lastModified: new Date(),
    changeFrequency: rota === "" || rota === "/files" ? "daily" : "weekly",
    priority: rota === "" ? 1 : 0.7,
  }))
}
