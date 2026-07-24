// Serviço para interagir com a API do Divine Pride

// Chave padrão do Divine Pride usada pelo site inteiro. Assim qualquer visitante
// consegue traduzir sem precisar cadastrar/colar a própria chave. Os tradutores
// já vêm com ela preenchida (o usuário ainda pode trocar pela dele se quiser).
export const DEFAULT_DIVINE_PRIDE_API_KEY = "7fb37c47225d90d26b26409ddfcc234c"

// Função para obter a API key (usa a key fornecida ou a padrão)
const getApiKey = (providedKey?: string): string => {
  if (providedKey) return providedKey

  // Tentar obter do localStorage se estiver no browser
  if (typeof window !== "undefined") {
    const savedKey = localStorage.getItem("divine_pride_api_key")
    if (savedKey) return savedKey
  }

  // Key padrão como fallback
  return DEFAULT_DIVINE_PRIDE_API_KEY
}

// Update the API_BASE_URL to use a more reliable CORS proxy
// Replace the current API_BASE_URL definition with this:
const API_BASE_URL = "https://corsproxy.io/?" + encodeURIComponent("https://divine-pride.net/api")

// Also add a fallback proxy in case the primary one fails
const FALLBACK_API_BASE_URL = "https://api.allorigins.win/raw?url=" + encodeURIComponent("https://divine-pride.net/api")

// Tipos de dados
export interface NpcIdentity {
  id: number
  name: string
  sprite: string
}

export interface NpcSpriteInfo {
  id: string
  name: string
  imageUrl: string
  gender?: "male" | "female" | "both"
  category?: string
}

// Cache para armazenar resultados e evitar chamadas repetidas
const spriteCache: Record<string, NpcSpriteInfo[]> = {}
const identityCache: Record<string, Record<string, NpcIdentity>> = {}

/**
 * Determina o gênero com base no nome do sprite
 */
export const determineGender = (name: string): "male" | "female" | "both" => {
  if (name.includes("_M_")) return "male"
  if (name.includes("_F_")) return "female"
  return "both"
}

/**
 * Categoriza o sprite com base no nome
 */
export const categorizeSprite = (name: string): string => {
  if (name.includes("_M_")) return "Humanos Masculinos"
  if (name.includes("_F_")) return "Humanos Femininos"
  if (name.includes("KAFRA")) return "Kafras"
  if (name.includes("MERCHANT") || name.includes("SHOP")) return "Comerciantes"
  if (name.includes("KID") || name.includes("CHILD")) return "Crianças"
  if (name.includes("SANTA") || name.includes("SUMMER") || name.includes("OKTOBERFEST") || name.includes("HANBOK"))
    return "Especiais"
  return "Outros"
}

// Adicionar mais logs para depuração e melhorar o tratamento de erros na função fetchNpcIdentities

// Update the fetchNpcIdentities function to use the same proxy approach
export async function fetchNpcIdentities(apiKey?: string): Promise<Record<string, NpcIdentity>> {
  // Verificar cache
  if (identityCache["all"]) {
    console.log("Usando cache de identidades de NPCs")
    return identityCache["all"]
  }

  console.log("Buscando identidades de NPCs da API Divine Pride...")
  const key = getApiKey(apiKey)

  // Try with primary proxy first
  try {
    const response = await fetch(`${API_BASE_URL}/database/NpcIdentity?apiKey=${key}`, {
      headers: {
        "Accept-Language": "en-US",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    })

    if (!response.ok) {
      throw new Error(`Erro ao buscar identidades de NPCs: ${response.status}`)
    }

    const data = await response.json()

    // Verificar se os dados são válidos
    if (!data || typeof data !== "object") {
      console.error("API retornou dados inválidos:", data)
      return {}
    }

    console.log(`Recebidas ${Object.keys(data).length} identidades de NPCs`)

    // Armazenar no cache
    identityCache["all"] = data

    return data
  } catch (error) {
    console.warn("Primary proxy failed for NPC identities:", error)

    // Try with fallback proxy
    try {
      const fallbackResponse = await fetch(`${FALLBACK_API_BASE_URL}/database/NpcIdentity?apiKey=${key}`, {
        headers: {
          "Accept-Language": "en-US",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(10000),
      })

      if (!fallbackResponse.ok) {
        throw new Error(`Erro ao buscar identidades de NPCs com proxy alternativo: ${fallbackResponse.status}`)
      }

      const data = await fallbackResponse.json()

      // Verificar se os dados são válidos
      if (!data || typeof data !== "object") {
        console.error("API retornou dados inválidos:", data)
        return {}
      }

      console.log(`Recebidas ${Object.keys(data).length} identidades de NPCs (via proxy alternativo)`)

      // Armazenar no cache
      identityCache["all"] = data

      return data
    } catch (fallbackError) {
      console.error("Erro ao acessar API Divine Pride:", fallbackError)
      return {}
    }
  }
}

/**
 * Busca informações de um sprite específico
 */
export async function fetchSpriteInfo(spriteId: string): Promise<NpcSpriteInfo | null> {
  try {
    // Construir URL da imagem
    const imageUrl = `https://static.divine-pride.net/images/npcsprites/${spriteId}.gif`

    // Verificar se a imagem existe
    const imageResponse = await fetch(imageUrl, { method: "HEAD" })

    if (!imageResponse.ok) {
      return null
    }

    // Determinar nome do sprite com base no ID
    // Isso é uma simplificação, idealmente viria da API
    const name = `NPC_${spriteId}`

    return {
      id: spriteId,
      name,
      imageUrl,
      gender: determineGender(name),
      category: categorizeSprite(name),
    }
  } catch (error) {
    console.error(`Erro ao buscar informações do sprite ${spriteId}:`, error)
    return null
  }
}

/**
 * Busca todos os sprites disponíveis
 */
export async function fetchAllSprites(apiKey?: string): Promise<NpcSpriteInfo[]> {
  // Verificar cache
  if (spriteCache["all"]) {
    console.log("Usando cache de sprites")
    return spriteCache["all"]
  }

  console.log("Buscando todos os sprites...")

  try {
    // Primeiro, buscar as identidades de NPCs
    const identities = await fetchNpcIdentities(apiKey)

    if (!identities || Object.keys(identities).length === 0) {
      console.warn("Não foi possível obter identidades de NPCs, tentando método alternativo")
      const alternativeSprites = await fetchSpritesByKnownIds()

      // Armazenar no cache
      spriteCache["all"] = alternativeSprites

      return alternativeSprites
    }

    // Converter identidades em sprites
    const sprites: NpcSpriteInfo[] = []

    Object.values(identities).forEach((identity) => {
      // Verificar se identity e identity.id são válidos
      if (identity && identity.id !== undefined) {
        sprites.push({
          id: String(identity.id), // Usar String() é mais seguro que toString()
          name: identity.sprite || identity.name || `NPC_${identity.id}`,
          imageUrl: `https://static.divine-pride.net/images/npcsprites/${identity.id}.gif`,
          gender: determineGender(identity.sprite || identity.name || ""),
          category: categorizeSprite(identity.sprite || identity.name || ""),
        })
      }
    })

    // Armazenar no cache
    spriteCache["all"] = sprites

    return sprites
  } catch (error) {
    console.error("Erro ao buscar todos os sprites:", error)

    // Tentar método alternativo em caso de erro
    console.log("Tentando método alternativo para buscar sprites...")
    try {
      const alternativeSprites = await fetchSpritesByKnownIds()
      return alternativeSprites
    } catch (fallbackError) {
      console.error("Erro no método alternativo:", fallbackError)
      // Retornar fallback estático em último caso
      return getFallbackSprites()
    }
  }
}

// Também vamos adicionar uma função alternativa para buscar sprites diretamente por IDs conhecidos
// Adicionar esta função após a função fetchAllSprites

/**
 * Busca sprites por IDs conhecidos (método alternativo quando a API falha)
 */
export async function fetchSpritesByKnownIds(): Promise<NpcSpriteInfo[]> {
  console.log("Buscando sprites por IDs conhecidos...")

  // Lista de IDs conhecidos de sprites de NPCs
  const knownIds = Array.from({ length: 200 }, (_, i) => i + 46) // IDs de 46 a 245

  const sprites: NpcSpriteInfo[] = []

  for (const id of knownIds) {
    const sprite: NpcSpriteInfo = {
      id: String(id),
      name: `NPC_${id}`,
      imageUrl: `https://static.divine-pride.net/images/npcsprites/${id}.gif`,
      gender: "both", // Gênero padrão
      category: "Outros", // Categoria padrão
    }

    // Tentar determinar gênero e categoria com base em padrões conhecidos
    if (id >= 47 && id <= 65) {
      sprite.gender = "male"
      sprite.category = "Humanos Masculinos"
      sprite.name = `1_M_${id - 46}`
    } else if (id >= 66 && id <= 80) {
      sprite.gender = "female"
      sprite.category = "Humanos Femininos"
      sprite.name = `1_F_${id - 65}`
    } else if (id >= 111 && id <= 117) {
      sprite.gender = "female"
      sprite.category = "Kafras"
      sprite.name = `4_F_KAFRA${id - 110}`
    }

    sprites.push(sprite)
  }

  return sprites
}

/**
 * Busca sprites por categoria
 */
export async function fetchSpritesByCategory(category: string, apiKey?: string): Promise<NpcSpriteInfo[]> {
  // Verificar cache
  if (spriteCache[category]) {
    return spriteCache[category]
  }

  try {
    // Buscar todos os sprites
    const allSprites = await fetchAllSprites(apiKey)

    // Filtrar por categoria
    const filteredSprites = allSprites.filter((sprite) => sprite.category === category)

    // Armazenar no cache
    spriteCache[category] = filteredSprites

    return filteredSprites
  } catch (error) {
    console.error(`Erro ao buscar sprites da categoria ${category}:`, error)
    return []
  }
}

/**
 * Busca sprites por termo de pesquisa
 */
export async function searchSprites(term: string, apiKey?: string): Promise<NpcSpriteInfo[]> {
  if (!term) return []

  try {
    // Buscar todos os sprites
    const allSprites = await fetchAllSprites(apiKey)

    // Filtrar por termo de pesquisa
    const searchTerm = term.toLowerCase()
    return allSprites.filter(
      (sprite) =>
        (sprite.name && sprite.name.toLowerCase().includes(searchTerm)) ||
        (sprite.id && sprite.id.toLowerCase().includes(searchTerm)),
    )
  } catch (error) {
    console.error(`Erro ao pesquisar sprites com o termo "${term}":`, error)
    return []
  }
}

// Update the checkApiAvailability function for better error handling
export async function checkApiAvailability(apiKey?: string): Promise<boolean> {
  const key = getApiKey(apiKey)

  // Try with primary proxy first
  try {
    console.log("Checking API availability with primary proxy...")
    const response = await fetch(`${API_BASE_URL}/database/Status?apiKey=${key}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      // Add a timeout to prevent hanging requests
      signal: AbortSignal.timeout(5000),
    })

    if (response.ok) {
      console.log("API is available with primary proxy")
      return true
    }
    throw new Error(`API returned status: ${response.status}`)
  } catch (error) {
    console.warn("Primary proxy failed:", error)

    // Try with fallback proxy
    try {
      console.log("Trying fallback proxy...")
      const fallbackResponse = await fetch(`${FALLBACK_API_BASE_URL}/database/Status?apiKey=${key}`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(5000),
      })

      if (fallbackResponse.ok) {
        console.log("API is available with fallback proxy")
        return true
      }
      throw new Error(`Fallback API returned status: ${fallbackResponse.status}`)
    } catch (fallbackError) {
      console.error("API Divine Pride não está disponível:", fallbackError)
      return false
    }
  }
}

// Melhorar a função getFallbackSprites para fornecer mais sprites
export function getFallbackSprites(): NpcSpriteInfo[] {
  console.log("Usando sprites de fallback")

  // Lista de sprites básicos para fallback
  return [
    {
      id: "46",
      name: "1_ETC_01",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/46.gif",
      gender: "both",
      category: "Outros",
    },
    {
      id: "47",
      name: "1_M_01",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/47.gif",
      gender: "male",
      category: "Humanos Masculinos",
    },
    {
      id: "111",
      name: "4_F_KAFRA1",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/111.gif",
      gender: "female",
      category: "Kafras",
    },
    {
      id: "112",
      name: "4_F_KAFRA2",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/112.gif",
      gender: "female",
      category: "Kafras",
    },
    {
      id: "113",
      name: "4_F_KAFRA3",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/113.gif",
      gender: "female",
      category: "Kafras",
    },
    {
      id: "114",
      name: "4_F_KAFRA4",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/114.gif",
      gender: "female",
      category: "Kafras",
    },
    {
      id: "115",
      name: "4_F_KAFRA5",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/115.gif",
      gender: "female",
      category: "Kafras",
    },
    {
      id: "116",
      name: "4_F_KAFRA6",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/116.gif",
      gender: "female",
      category: "Kafras",
    },
    {
      id: "117",
      name: "4_F_KAFRA7",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/117.gif",
      gender: "female",
      category: "Kafras",
    },
    {
      id: "26",
      name: "SANTA",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/26.gif",
      gender: "male",
      category: "Especiais",
    },
    {
      id: "27",
      name: "SUMMER",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/27.gif",
      gender: "both",
      category: "Especiais",
    },
    {
      id: "28",
      name: "HANBOK",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/28.gif",
      gender: "both",
      category: "Especiais",
    },
    {
      id: "29",
      name: "OKTOBERFEST",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/29.gif",
      gender: "both",
      category: "Especiais",
    },
    {
      id: "81",
      name: "4_DOG01",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/81.gif",
      gender: "both",
      category: "Outros",
    },
    {
      id: "82",
      name: "4_KID01",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/82.gif",
      gender: "both",
      category: "Crianças",
    },
    {
      id: "83",
      name: "4_M_01",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/83.gif",
      gender: "male",
      category: "Humanos Masculinos",
    },
    {
      id: "84",
      name: "4_M_02",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/84.gif",
      gender: "male",
      category: "Humanos Masculinos",
    },
    {
      id: "85",
      name: "4_M_03",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/85.gif",
      gender: "male",
      category: "Humanos Masculinos",
    },
    {
      id: "86",
      name: "4_M_04",
      imageUrl: "https://static.divine-pride.net/images/npcsprites/86.gif",
      gender: "male",
      category: "Humanos Masculinos",
    },
    // Adicione mais sprites de fallback conforme necessário
  ]
}
