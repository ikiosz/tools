"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, Info } from "lucide-react"
import Link from "next/link"

// Tipo para os clientes de servidores
type ServerClient = {
  id: string
  name: string
  region: string
  flag: string
  flagCode: string
  lastUpdate: string
  downloadUrl?: string
  officialSite?: string
  status: "online" | "maintenance" | "unknown"
}

export function ServerClients() {
  // Lista de clientes de servidores
  const clients: ServerClient[] = [
    {
      id: "bro",
      name: "bRO (Brasil)",
      region: "Brasil",
      flag: "🇧🇷",
      flagCode: "BR",
      lastUpdate: "18/09/2024",
      downloadUrl: "https://playragnarokonlinebr.com/download",
      officialSite: "https://playragnarokonlinebr.com",
      status: "online",
    },
    {
      id: "iro",
      name: "iRO (Internacional)",
      region: "Internacional",
      flag: "🇺🇸",
      flagCode: "US",
      lastUpdate: "16/09/2024",
      downloadUrl: "https://www.playragnarok.com/download/",
      officialSite: "https://www.playragnarok.com",
      status: "online",
    },
    {
      id: "jro",
      name: "jRO (Japão)",
      region: "Japão",
      flag: "🇯🇵",
      flagCode: "JP",
      lastUpdate: "16/09/2024",
      downloadUrl: "https://ragnarokonline.gungho.jp/gameguide/download/",
      officialSite: "https://ragnarokonline.gungho.jp",
      status: "online",
    },
    {
      id: "kro",
      name: "kRO (Coreia)",
      region: "Coreia",
      flag: "🇰🇷",
      flagCode: "KR",
      lastUpdate: "19/09/2024",
      downloadUrl: "https://ro.gnjoy.com/index.asp",
      officialSite: "https://ro.gnjoy.com",
      status: "online",
    },
    {
      id: "kro-zero",
      name: "kRO Zero (Coreia)",
      region: "Coreia",
      flag: "🇰🇷",
      flagCode: "KR",
      lastUpdate: "18/09/2024",
      downloadUrl: "https://roz.gnjoy.com/index.asp",
      officialSite: "https://roz.gnjoy.com",
      status: "online",
    },
    {
      id: "twro",
      name: "twRO (Taiwan)",
      region: "Taiwan",
      flag: "🇹🇼",
      flagCode: "TW",
      lastUpdate: "10/09/2024",
      downloadUrl: "https://ro.gnjoy.com.tw/download",
      officialSite: "https://ro.gnjoy.com.tw",
      status: "online",
    },
  ]

  return (
    <div className="mt-6">
      <Card className="border shadow-sm">
        <CardHeader>
          <CardTitle>Clientes Oficiais de Ragnarok Online</CardTitle>
          <CardDescription>
            Lista de clientes oficiais de Ragnarok Online de diferentes regiões com links para download
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="w-[100px]">Região</TableHead>
                  <TableHead>Servidor</TableHead>
                  <TableHead className="w-[150px]">Atualizado em</TableHead>
                  <TableHead className="w-[150px] text-center">Status</TableHead>
                  <TableHead className="w-[200px] text-right">Download</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.map((client) => (
                  <TableRow key={client.id} className="border-t">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="relative w-8 h-6 overflow-hidden rounded-sm border">
                          <img
                            src={`https://flagcdn.com/w80/${client.flagCode.toLowerCase()}.png`}
                            alt={`Bandeira ${client.region}`}
                            className="object-cover w-full h-full"
                          />
                        </div>
                        <span>{client.region}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{client.name}</div>
                    </TableCell>
                    <TableCell>{client.lastUpdate}</TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className={
                          client.status === "online"
                            ? "bg-green-100 dark:bg-green-950/20 text-green-700 dark:text-green-500 border-green-200 dark:border-green-800"
                            : client.status === "maintenance"
                              ? "bg-amber-100 dark:bg-amber-950/20 text-amber-700 dark:text-amber-500 border-amber-200 dark:border-amber-800"
                              : "bg-muted text-muted-foreground border"
                        }
                      >
                        {client.status === "online"
                          ? "Online"
                          : client.status === "maintenance"
                            ? "Manutenção"
                            : "Desconhecido"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {client.officialSite && (
                          <Link href={client.officialSite} target="_blank" rel="noopener noreferrer">
                            <Button variant="ghost" size="sm">
                              <Info className="h-4 w-4 mr-1" /> Site
                            </Button>
                          </Link>
                        )}
                        {client.downloadUrl && (
                          <Link href={client.downloadUrl} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="sm">
                              <Download className="h-4 w-4 mr-1" /> Download
                            </Button>
                          </Link>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
