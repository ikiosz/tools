"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Trash, Copy, FileDown } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type LoadingImage = {
  filename: string
}

type AdminAccount = {
  aid: string
}

export function ClientInfoGenerator() {
  const { toast } = useToast()
  const [serverName, setServerName] = useState("AlfheiM")
  const [serverAddress, setServerAddress] = useState("127.0.0.1")
  const [serverPort, setServerPort] = useState("6900")
  const [clientVersion, setClientVersion] = useState("55")
  const [langType, setLangType] = useState("12")
  const [serviceType, setServiceType] = useState("korea")
  const [serverType, setServerType] = useState("primary")
  const [registrationWeb, setRegistrationWeb] = useState("www.yourserver.com")
  const [loadingImages, setLoadingImages] = useState<LoadingImage[]>([
    { filename: "loading00.jpg" },
    { filename: "loading01.jpg" },
    { filename: "loading02.jpg" },
  ])
  const [adminAccounts, setAdminAccounts] = useState<AdminAccount[]>([{ aid: "2000000" }])
  const [generatedXml, setGeneratedXml] = useState("")

  const addLoadingImage = () => {
    setLoadingImages([...loadingImages, { filename: `loading0${loadingImages.length}.jpg` }])
  }

  const removeLoadingImage = (index: number) => {
    setLoadingImages(loadingImages.filter((_, i) => i !== index))
  }

  const updateLoadingImage = (index: number, value: string) => {
    setLoadingImages(loadingImages.map((img, i) => (i === index ? { filename: value } : img)))
  }

  const addAdminAccount = () => {
    setAdminAccounts([...adminAccounts, { aid: "" }])
  }

  const removeAdminAccount = (index: number) => {
    setAdminAccounts(adminAccounts.filter((_, i) => i !== index))
  }

  const updateAdminAccount = (index: number, value: string) => {
    setAdminAccounts(adminAccounts.map((acc, i) => (i === index ? { aid: value } : acc)))
  }

  const escapeXml = (value: string) => {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;")
  }

  const generateXml = () => {
    if (!serverName || !serverAddress || !serverPort) {
      toast({
        title: "Erro",
        description: "Nome do servidor, endereço e porta são obrigatórios",
        variant: "destructive",
      })
      return
    }

    let xml = `<?xml version="1.0" encoding="euc-kr" ?>\n`
    xml += `<clientinfo>\n`
    xml += `\t<desc>Ragnarok Client Information</desc>\n`
    xml += `\t<servicetype>${escapeXml(serviceType)}</servicetype>\n`
    xml += `\t<servertype>${escapeXml(serverType)}</servertype>\n`
    xml += `\t<connection>\n`
    xml += `\t\t<display>${escapeXml(serverName)}</display>\n`
    xml += `\t\t<address>${escapeXml(serverAddress)}</address>\n`
    xml += `\t\t<port>${escapeXml(serverPort)}</port>\n`
    xml += `\t\t<version>${escapeXml(clientVersion)}</version>\n`
    xml += `\t\t<langtype>${escapeXml(langType)}</langtype>\n`
    xml += `\t\t<registrationweb>${escapeXml(registrationWeb)}</registrationweb>\n`

    if (loadingImages.length > 0) {
      xml += `\t\t<loading>\n`
      loadingImages.forEach((img) => {
        xml += `\t\t\t<image>${escapeXml(img.filename)}</image>\n`
      })
      xml += `\t\t</loading>\n`
    }

    if (adminAccounts.length > 0) {
      xml += `\t\t<aid>\n`
      adminAccounts.forEach((acc) => {
        if (acc.aid) {
          xml += `\t\t\t<admin>${escapeXml(acc.aid)}</admin>\n`
        }
      })
      xml += `\t\t</aid>\n`
    }

    xml += `\t</connection>\n`
    xml += `\t\n`
    xml += `</clientinfo>\n`

    setGeneratedXml(xml)

    toast({
      title: "XML gerado com sucesso!",
      description: "Você pode copiar ou baixar o XML agora.",
    })
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedXml)
    toast({
      title: "Copiado!",
      description: "XML copiado para a área de transferência.",
    })
  }

  const downloadXml = () => {
    const element = document.createElement("a")
    const file = new Blob([generatedXml], { type: "text/xml" })
    element.href = URL.createObjectURL(file)
    element.download = "clientinfo.xml"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <Tabs defaultValue="basic">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="basic">Configuração Básica</TabsTrigger>
        <TabsTrigger value="advanced">Configuração Avançada</TabsTrigger>
      </TabsList>

      <TabsContent value="basic" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="server-name">Nome do Servidor</Label>
            <Input
              id="server-name"
              value={serverName}
              onChange={(e) => setServerName(e.target.value)}
              placeholder="Ex: AlfheiM"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="server-address">Endereço do Servidor</Label>
            <Input
              id="server-address"
              value={serverAddress}
              onChange={(e) => setServerAddress(e.target.value)}
              placeholder="Ex: 127.0.0.1"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="server-port">Porta do Servidor</Label>
            <Input
              id="server-port"
              value={serverPort}
              onChange={(e) => setServerPort(e.target.value)}
              placeholder="Ex: 6900"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-version">Versão do Cliente</Label>
            <Input
              id="client-version"
              value={clientVersion}
              onChange={(e) => setClientVersion(e.target.value)}
              placeholder="Ex: 55"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lang-type">Tipo de Idioma</Label>
            <Input id="lang-type" value={langType} onChange={(e) => setLangType(e.target.value)} placeholder="Ex: 12" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="registration-web">Site de Registro</Label>
            <Input
              id="registration-web"
              value={registrationWeb}
              onChange={(e) => setRegistrationWeb(e.target.value)}
              placeholder="Ex: www.yourserver.com"
            />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="advanced" className="space-y-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="service-type">Tipo de Serviço</Label>
            <Input
              id="service-type"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              placeholder="Ex: korea"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="server-type">Tipo de Servidor</Label>
            <Input
              id="server-type"
              value={serverType}
              onChange={(e) => setServerType(e.target.value)}
              placeholder="Ex: primary"
            />
          </div>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Imagens de Loading</h3>
                <Button variant="outline" size="sm" onClick={addLoadingImage}>
                  <Plus className="h-4 w-4 mr-1" /> Adicionar
                </Button>
              </div>

              {loadingImages.map((img, index) => (
                <div key={index} className="flex items-center gap-2 mb-2">
                  <Input
                    value={img.filename}
                    onChange={(e) => updateLoadingImage(index, e.target.value)}
                    placeholder="Nome do arquivo"
                  />
                  <Button variant="destructive" size="icon" onClick={() => removeLoadingImage(index)}>
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Contas de Administrador</h3>
                <Button variant="outline" size="sm" onClick={addAdminAccount}>
                  <Plus className="h-4 w-4 mr-1" /> Adicionar
                </Button>
              </div>

              {adminAccounts.map((acc, index) => (
                <div key={index} className="flex items-center gap-2 mb-2">
                  <Input
                    value={acc.aid}
                    onChange={(e) => updateAdminAccount(index, e.target.value)}
                    placeholder="Account ID"
                  />
                  <Button variant="destructive" size="icon" onClick={() => removeAdminAccount(index)}>
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <div className="flex flex-col gap-4 mt-8">
        <Button onClick={generateXml} className="w-full">
          Gerar XML
        </Button>

        {generatedXml && (
          <div className="space-y-4">
            <Textarea value={generatedXml} readOnly rows={10} className="font-mono text-sm" />

            <div className="flex gap-2">
              <Button variant="outline" onClick={copyToClipboard} className="flex-1">
                <Copy className="h-4 w-4 mr-2" /> Copiar
              </Button>
              <Button variant="outline" onClick={downloadXml} className="flex-1">
                <FileDown className="h-4 w-4 mr-2" /> Baixar
              </Button>
            </div>
          </div>
        )}
      </div>
    </Tabs>
  )
}
