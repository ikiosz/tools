import { type NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET(request: NextRequest) {
  try {
    // Extrair parâmetros da URL
    const searchParams = request.nextUrl.searchParams
    const endpoint = searchParams.get("endpoint")
    const apiKey = searchParams.get("apiKey")
    const language = searchParams.get("language") || "pt"

    if (!endpoint || !apiKey) {
      return NextResponse.json({ error: "Parâmetros 'endpoint' e 'apiKey' são obrigatórios" }, { status: 400 })
    }

    // Construir URL da API Divine Pride
    const apiUrl = `https://www.divine-pride.net/api/database/${endpoint}?apiKey=${apiKey}`

    // Fazer a requisição para a API
    const response = await fetch(apiUrl, {
      headers: {
        Accept: "application/json",
        "Accept-Language": language,
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
      cache: "no-store",
    })

    // Se a resposta não for ok, retornar o erro
    if (!response.ok) {
      return NextResponse.json(
        {
          error: `API Divine Pride retornou erro: ${response.status} ${response.statusText}`,
          status: response.status,
          statusText: response.statusText,
        },
        { status: response.status },
      )
    }

    // Obter os dados da resposta
    const data = await response.json()

    // Retornar os dados
    return NextResponse.json(data)
  } catch (error) {
    console.error("Erro no proxy Divine Pride:", error)
    return NextResponse.json(
      { error: `Erro ao acessar a API: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 },
    )
  }
}
