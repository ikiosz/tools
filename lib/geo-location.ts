/**
 * Serviço de geolocalização baseado em IP
 *
 * Este módulo fornece funções para determinar a localização geográfica
 * de um usuário com base em seu endereço IP.
 */

interface GeoLocationData {
  city?: string
  region?: string
  country_name?: string
  country_code?: string
  latitude?: number
  longitude?: number
  timezone?: string
  org?: string
  error?: boolean
  reason?: string
}

/**
 * Obtém informações de localização baseadas no endereço IP
 *
 * @param ip Endereço IP para consulta
 * @returns Dados de localização ou null em caso de erro
 */
export async function getLocationFromIP(ip: string): Promise<string | null> {
  // Não consultar IPs privados ou inválidos
  if (
    ip === "127.0.0.1" ||
    ip === "localhost" ||
    ip.startsWith("192.168.") ||
    ip.startsWith("10.") ||
    ip.startsWith("172.16.") ||
    ip === "0.0.0.0" ||
    !ip
  ) {
    return "Rede Local"
  }

  try {
    // Usar ipapi.co como serviço de geolocalização (gratuito com limite de requisições)
    const response = await fetch(`https://ipapi.co/${ip}/json/`)

    if (!response.ok) {
      console.error(`Erro ao consultar geolocalização: ${response.status}`)
      return null
    }

    const data: GeoLocationData = await response.json()

    // Verificar se a resposta contém um erro
    if (data.error) {
      console.error(`Erro na API de geolocalização: ${data.reason}`)
      return null
    }

    // Formatar a localização como "Cidade, País"
    let location = ""

    if (data.city) {
      location += data.city
    }

    if (data.country_name) {
      if (location) {
        location += ", "
      }
      location += data.country_name
    }

    return location || null
  } catch (error) {
    console.error("Erro ao obter localização do IP:", error)
    return null
  }
}

/**
 * Serviço alternativo de geolocalização usando ipinfo.io
 * Útil como fallback caso o primeiro serviço falhe
 *
 * @param ip Endereço IP para consulta
 * @returns Dados de localização ou null em caso de erro
 */
export async function getLocationFromIPAlternative(ip: string): Promise<string | null> {
  // Não consultar IPs privados ou inválidos
  if (
    ip === "127.0.0.1" ||
    ip === "localhost" ||
    ip.startsWith("192.168.") ||
    ip.startsWith("10.") ||
    ip.startsWith("172.16.") ||
    ip === "0.0.0.0" ||
    !ip
  ) {
    return "Rede Local"
  }

  try {
    // Usar ipinfo.io como serviço alternativo (também gratuito com limite)
    // Em produção, você pode adicionar um token: `${ip}/json?token=SEU_TOKEN`
    const response = await fetch(`https://ipinfo.io/${ip}/json`)

    if (!response.ok) {
      console.error(`Erro ao consultar geolocalização alternativa: ${response.status}`)
      return null
    }

    const data = await response.json()

    // Formatar a localização como "Cidade, País"
    let location = ""

    if (data.city) {
      location += data.city
    }

    if (data.country) {
      if (location) {
        location += ", "
      }
      location += data.country
    }

    return location || null
  } catch (error) {
    console.error("Erro ao obter localização alternativa do IP:", error)
    return null
  }
}
