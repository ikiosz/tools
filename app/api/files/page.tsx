"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import { FileText, ImageIcon, Plus, Trash, Edit, Save, X, Download } from "lucide-react"

type File = {
  id: number
  name: string
  description: string
  access: "free" | "apoiador"
  url: string
  image_url: string | null
  type: "file" | "image"
  upload_date: string
  downloads: number
  created_at: string
  updated_at: string
}

export default function AdminFilesPage() {
  const { toast } = useToast()
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(true)
  const [newFile, setNewFile] = useState({
    name: "",
    description: "",
    access: "free" as const,
    url: "",
    image_url: "",
    type: "file" as const,
  })
  const [editingFile, setEditingFile] = useState<File | null>(null)

  useEffect(() => {
    fetchFiles()
  }, [])

  const fetchFiles = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/files")
      const data = await response.json()

      if (data.success) {
        setFiles(data.files)
      } else {
        toast({
          title: "Erro",
          description: data.message || "Erro ao carregar arquivos",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao buscar arquivos:", error)
      toast({
        title: "Erro",
        description: "Não foi possível carregar os arquivos",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddFile = async () => {
    try {
      const response = await fetch("/api/admin/files", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newFile),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Sucesso",
          description: "Arquivo adicionado com sucesso",
        })
        setNewFile({
          name: "",
          description: "",
          access: "free",
          url: "",
          image_url: "",
          type: "file",
        })
        fetchFiles()
      } else {
        toast({
          title: "Erro",
          description: data.message || "Erro ao adicionar arquivo",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao adicionar arquivo:", error)
      toast({
        title: "Erro",
        description: "Não foi possível adicionar o arquivo",
        variant: "destructive",
      })
    }
  }

  const handleUpdateFile = async () => {
    if (!editingFile) return

    try {
      const response = await fetch(`/api/admin/files/${editingFile.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editingFile),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Sucesso",
          description: "Arquivo atualizado com sucesso",
        })
        setEditingFile(null)
        fetchFiles()
      } else {
        toast({
          title: "Erro",
          description: data.message || "Erro ao atualizar arquivo",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao atualizar arquivo:", error)
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o arquivo",
        variant: "destructive",
      })
    }
  }

  const handleDeleteFile = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir este arquivo?")) return

    try {
      const response = await fetch(`/api/admin/files/${id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Sucesso",
          description: "Arquivo excluído com sucesso",
        })
        fetchFiles()
      } else {
        toast({
          title: "Erro",
          description: data.message || "Erro ao excluir arquivo",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao excluir arquivo:", error)
      toast({
        title: "Erro",
        description: "Não foi possível excluir o arquivo",
        variant: "destructive",
      })
    }
  }

  const resetDownloads = async (id: number) => {
    if (!confirm("Tem certeza que deseja zerar o contador de downloads deste arquivo?")) return

    try {
      const response = await fetch(`/api/admin/files/${id}/reset-downloads`, {
        method: "POST",
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Sucesso",
          description: "Contador de downloads zerado com sucesso",
        })
        fetchFiles()
      } else {
        toast({
          title: "Erro",
          description: data.message || "Erro ao zerar contador",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao zerar contador:", error)
      toast({
        title: "Erro",
        description: "Não foi possível zerar o contador",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Gerenciar Arquivos</h1>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Adicionar Novo Arquivo</CardTitle>
          <CardDescription>Preencha os campos abaixo para adicionar um novo arquivo</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nome</label>
              <Input
                value={newFile.name}
                onChange={(e) => setNewFile({ ...newFile, name: e.target.value })}
                placeholder="Nome do arquivo"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">URL</label>
              <Input
                value={newFile.url}
                onChange={(e) => setNewFile({ ...newFile, url: e.target.value })}
                placeholder="URL do arquivo para download"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Descrição</label>
            <Textarea
              value={newFile.description}
              onChange={(e) => setNewFile({ ...newFile, description: e.target.value })}
              placeholder="Descrição do arquivo"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Tipo</label>
              <Select
                value={newFile.type}
                onValueChange={(value: "file" | "image") => setNewFile({ ...newFile, type: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="file">Arquivo</SelectItem>
                  <SelectItem value="image">Imagem</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Acesso</label>
              <Select
                value={newFile.access}
                onValueChange={(value: "free" | "apoiador") => setNewFile({ ...newFile, access: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o acesso" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="apoiador">Apoiador</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">URL da Imagem (opcional)</label>
              <Input
                value={newFile.image_url}
                onChange={(e) => setNewFile({ ...newFile, image_url: e.target.value })}
                placeholder="URL da imagem de capa"
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleAddFile} className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> Adicionar Arquivo
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Arquivos Cadastrados</CardTitle>
          <CardDescription>Gerencie os arquivos disponíveis para download</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Acesso</TableHead>
                    <TableHead>Downloads</TableHead>
                    <TableHead>Data de Upload</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {files.length > 0 ? (
                    files.map((file) => (
                      <TableRow key={file.id}>
                        {editingFile?.id === file.id ? (
                          <>
                            <TableCell colSpan={5}>
                              <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <label className="block text-sm font-medium mb-1">Nome</label>
                                    <Input
                                      value={editingFile.name}
                                      onChange={(e) => setEditingFile({ ...editingFile, name: e.target.value })}
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium mb-1">URL</label>
                                    <Input
                                      value={editingFile.url}
                                      onChange={(e) => setEditingFile({ ...editingFile, url: e.target.value })}
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-sm font-medium mb-1">Descrição</label>
                                  <Textarea
                                    value={editingFile.description}
                                    onChange={(e) => setEditingFile({ ...editingFile, description: e.target.value })}
                                    rows={2}
                                  />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div>
                                    <label className="block text-sm font-medium mb-1">Tipo</label>
                                    <Select
                                      value={editingFile.type}
                                      onValueChange={(value: "file" | "image") =>
                                        setEditingFile({ ...editingFile, type: value })
                                      }
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="file">Arquivo</SelectItem>
                                        <SelectItem value="image">Imagem</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium mb-1">Acesso</label>
                                    <Select
                                      value={editingFile.access}
                                      onValueChange={(value: "free" | "apoiador") =>
                                        setEditingFile({ ...editingFile, access: value })
                                      }
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="free">Free</SelectItem>
                                        <SelectItem value="apoiador">Apoiador</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium mb-1">URL da Imagem</label>
                                    <Input
                                      value={editingFile.image_url || ""}
                                      onChange={(e) => setEditingFile({ ...editingFile, image_url: e.target.value })}
                                    />
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button size="sm" variant="outline" onClick={() => setEditingFile(null)}>
                                  <X className="h-4 w-4" />
                                </Button>
                                <Button size="sm" onClick={handleUpdateFile}>
                                  <Save className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </>
                        ) : (
                          <>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {file.type === "image" ? (
                                  <ImageIcon className="h-4 w-4 text-blue-500" />
                                ) : (
                                  <FileText className="h-4 w-4 text-green-500" />
                                )}
                                <span>{file.name}</span>
                              </div>
                            </TableCell>
                            <TableCell>{file.type === "image" ? "Imagem" : "Arquivo"}</TableCell>
                            <TableCell>
                              <span className={file.access === "apoiador" ? "text-blue-500 font-medium" : ""}>
                                {file.access === "apoiador" ? "Apoiador" : "Free"}
                              </span>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Download className="h-4 w-4 text-muted-foreground" />
                                <span>{file.downloads}</span>
                              </div>
                            </TableCell>
                            <TableCell>{new Date(file.upload_date).toLocaleDateString()}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button size="sm" variant="outline" onClick={() => resetDownloads(file.id)}>
                                  Zerar Downloads
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => setEditingFile(file)}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => handleDeleteFile(file.id)}>
                                  <Trash className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </>
                        )}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Nenhum arquivo cadastrado
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
