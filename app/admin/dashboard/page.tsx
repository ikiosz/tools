'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
	Crown,
	Download,
	File,
	FileText,
	Folder,
	ImageIcon,
	LinkIcon,
	Pencil,
	Search,
	Shield,
	Trash,
	Upload,
	Users,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Importe o componente de gerenciamento de categorias
import { CategoriesManagement } from './_components/categories-manaement';

// Importe o componente CategorySelector
import { CategorySelector } from './_components/category-selector';

// Importe o componente FileEditDialog
import { FileEditDialog } from './_components/file-edit-dialog';

// Tipo para os arquivos
type UploadedFile = {
	id: string;
	name: string;
	description: string;
	access: 'free' | 'apoiador';
	url: string;
	imageUrl?: string;
	type: 'file' | 'image';
	uploadDate: string;
	downloads: number;
	categoryId?: string;
	categoryName?: string;
};

// Tipo para usuários
type User = {
	id: number;
	name: string;
	email: string;
	role: string;
	is_premium: boolean;
	registeredAt: string;
};

// Tipo para categorias
type Category = {
	id: string;
	name: string;
	description: string;
	created_at: string;
	file_count: number;
};

export default function AdminDashboardPage() {
	const router = useRouter();
	const { toast } = useToast();
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState('');
	const [users, setUsers] = useState<User[]>([]);
	const [isLoadingUsers, setIsLoadingUsers] = useState(true);

	// Estado para arquivos
	const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

	// Estados para o formulário de arquivo
	const [fileName, setFileName] = useState('');
	const [fileUrl, setFileUrl] = useState('');
	const [imageUrl, setImageUrl] = useState('');
	const [fileDescription, setFileDescription] = useState('');
	const [fileAccess, setFileAccess] = useState<'free' | 'apoiador'>('free');
	const [fileSearchTerm, setFileSearchTerm] = useState('');
	const [isUploading, setIsUploading] = useState(false);
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);
	const [selectedCategoryId, setSelectedCategoryId] = useState('');

	// Estados para edição de arquivo
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [editingFile, setEditingFile] = useState<UploadedFile | null>(null);

	// Remova também os estados que não são mais necessários:
	// const [editFileName, setEditFileName] = useState("")
	// const [editFileUrl, setEditFileUrl] = useState("")
	// const [editImageUrl, setEditImageUrl] = useState("")
	// const [editFileDescription, setEditFileDescription] = useState("")
	// const [editFileAccess, setEditFileAccess] = useState<"free" | "apoiador">("free")
	// const [editPreviewUrl, setEditPreviewUrl] = useState<string | null>(null)
	// const [editCategoryId, setEditCategoryId] = useState("")
	// const [isEditing, setIsEditing] = useState(false)

	// Remova os estados relacionados a categorias que não são mais necessários
	// Remova estas linhas:

	// Estados para categorias
	// const [categories, setCategories] = useState<Category[]>([])
	// const [isLoadingCategories, setIsLoadingCategories] = useState(true)
	// const [categorySearchTerm, setCategorySearchTerm] = useState("")

	// Estados para o formulário de categoria
	// const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
	// const [isCreatingCategory, setIsCreatingCategory] = useState(false)
	// const [newCategory, setNewCategory] = useState({ name: "", description: "" })

	// Estados para edição de categoria
	// const [isEditCategoryDialogOpen, setIsEditCategoryDialogOpen] = useState(false)
	// const [editingCategory, setEditingCategory] = useState<Category | null>(null)
	// const [editCategoryName, setEditCategoryName] = useState("")
	// const [editCategoryDescription, setEditCategoryDescription] = useState("")
	// const [isEditingCategory, setIsEditingCategory] = useState(false)

	const { data: session, status } = useSession();
	const user = session?.user;

	// Adicionar estado para estatísticas
	const [statistics, setStatistics] = useState({
		totalUsers: 0,
		totalSupporters: 0,
		totalFiles: 0,
		totalDownloads: 0,
		dailyVisits: 0,
		totalVisits: 0,
		totalCategories: 0,
	});

	useEffect(() => {
		// Verificar se o usuário está logado e é admin
		if (user && user?.role !== 'admin') {
			toast({
				title: 'Acesso negado',
				description: 'Você não tem permissão para acessar esta página.',
				variant: 'destructive',
			});
			router.push('/dashboard');
			return;
		}

		setIsLoading(false);

		// Carregar usuários do banco de dados
		fetchUsers();

		// Carregar arquivos do banco de dados
		fetchFiles();

		// Remova a chamada para fetchCategories no useEffect
		// Modifique o useEffect para não chamar fetchCategories:

		// Remova esta linha:
		// Carregar categorias
		// fetchCategories()

		// Carregar estatísticas
		fetchStatistics();
	}, [router, toast, user]);

	// Atualizar a função fetchStatistics para armazenar os dados no estado
	const fetchStatistics = async () => {
		try {
			const response = await fetch('/api/statistics');
			if (!response.ok) {
				throw new Error(
					`Erro ao buscar estatísticas: ${response.status}`
				);
			}
			const data = await response.json();

			// Adicionar contagem de categorias às estatísticas
			const categoriesResponse = await fetch('/api/categories');
			if (categoriesResponse.ok) {
				const categoriesData = await categoriesResponse.json();
				if (
					categoriesData.success &&
					Array.isArray(categoriesData.categories)
				) {
					data.totalCategories = categoriesData.categories.length;
				}
			}

			setStatistics(data);
		} catch (error) {
			console.error('Erro ao buscar estatísticas:', error);
			toast({
				title: 'Erro',
				description: 'Não foi possível carregar as estatísticas.',
				variant: 'destructive',
			});
		}
	};

	// Remova também as funções relacionadas a categorias
	// Remova estas funções:

	// Função para buscar categorias
	// const fetchCategories = async () => {
	//   setIsLoadingCategories(true)
	//   try {
	//     const response = await fetch("/api/categories")
	//     if (!response.ok) {
	//       throw new Error(`Erro ao buscar categorias: ${response.status}`)
	//     }
	//     const data = await response.json()
	//     if (data.success && Array.isArray(data.categories)) {
	//       setCategories(data.categories)

	//       // Se não houver categoria selecionada e existirem categorias, selecione a primeira
	//       if (!selectedCategoryId && data.categories.length > 0) {
	//         setSelectedCategoryId(data.categories[0].id)
	//       }
	//     }
	//   } catch (error) {
	//     console.error("Erro ao buscar categorias:", error)
	//     toast({
	//       title: "Erro",
	//       description: "Não foi possível carregar a lista de categorias.",
	//       variant: "destructive",
	//     })
	//   } finally {
	//     setIsLoadingCategories(false)
	//   }
	// }

	// Adicionar função para buscar arquivos
	const fetchFiles = async () => {
		try {
			const response = await fetch('/api/files');
			if (!response.ok) {
				throw new Error(`Erro ao buscar arquivos: ${response.status}`);
			}
			const data = await response.json();
			if (data.success && Array.isArray(data.files)) {
				setUploadedFiles(
					data.files.map((file: any) => ({
						id: file.id,
						name: file.name,
						description: file.description,
						access: file.access,
						url: file.url,
						imageUrl: file.image_url,
						type: file.type,
						uploadDate: new Date(
							file.upload_date || file.created_at
						).toLocaleDateString(),
						downloads: file.downloads,
						category_id: file.category_id,
						categoryName: file.category_name,
					}))
				);
			}
		} catch (error) {
			console.error('Erro ao buscar arquivos:', error);
			toast({
				title: 'Erro',
				description: 'Não foi possível carregar a lista de arquivos.',
				variant: 'destructive',
			});
		}
	};

	const fetchUsers = async () => {
		setIsLoadingUsers(true);
		try {
			const response = await fetch('/api/users');
			if (!response.ok) {
				throw new Error(`Erro ao buscar usuários: ${response.status}`);
			}
			const data = await response.json();
			setUsers(
				data.users.map((user: any) => ({
					...user,
					registeredAt: new Date(
						user.created_at
					).toLocaleDateString(),
				}))
			);
		} catch (error) {
			console.error('Erro ao buscar usuários:', error);
			toast({
				title: 'Erro',
				description: 'Não foi possível carregar a lista de usuários.',
				variant: 'destructive',
			});
		} finally {
			setIsLoadingUsers(false);
		}
	};

	const togglePremium = async (userId: number) => {
		try {
			// Usar o método PUT corretamente
			const response = await fetch(
				`/api/users/${userId}/toggle-premium`,
				{
					method: 'PUT',
					headers: {
						'Content-Type': 'application/json',
					},
				}
			);

			// Verificar se a resposta é JSON válido antes de tentar fazer o parse
			const contentType = response.headers.get('content-type');
			if (!contentType || !contentType.includes('application/json')) {
				throw new Error(
					`Resposta inválida do servidor: ${await response.text()}`
				);
			}

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(
					errorData.error ||
						`Erro ao atualizar usuário: ${response.status}`
				);
			}

			const data = await response.json();

			// Atualizar a lista de usuários
			setUsers(
				users.map((user) => {
					if (user.id === userId) {
						return { ...user, is_premium: data.is_premium };
					}
					return user;
				})
			);

			toast({
				title: 'Status atualizado',
				description: `Status de apoiador do usuário atualizado com sucesso.`,
			});
		} catch (error) {
			console.error('Erro ao atualizar status de apoiador:', error);
			toast({
				title: 'Erro',
				description: `Não foi possível atualizar o status de apoiador: ${
					error instanceof Error ? error.message : 'Erro desconhecido'
				}`,
				variant: 'destructive',
			});
		}
	};

	const filteredUsers = users.filter(
		(user) =>
			user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			user.email.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const filteredFiles = uploadedFiles.filter(
		(file) =>
			file.name.toLowerCase().includes(fileSearchTerm.toLowerCase()) ||
			file.description
				.toLowerCase()
				.includes(fileSearchTerm.toLowerCase())
	);

	// const filteredCategories = categories.filter(
	//   (category) =>
	//     category.name.toLowerCase().includes(categorySearchTerm.toLowerCase()) ||
	//     category.description.toLowerCase().includes(categorySearchTerm.toLowerCase()),
	// )

	// Função para visualizar a imagem de capa
	const handlePreviewImage = () => {
		if (imageUrl) {
			setPreviewUrl(imageUrl);
		} else {
			toast({
				title: 'Erro',
				description: 'Por favor, insira uma URL de imagem válida.',
				variant: 'destructive',
			});
		}
	};

	// Remova também a função handleEditPreviewImage, pois ela não é mais necessária

	// Função para enviar o arquivo
	const handleFileUpload = async () => {
		if (!fileName || !fileUrl || !fileDescription || !selectedCategoryId) {
			toast({
				title: 'Erro',
				description:
					'Por favor, preencha todos os campos obrigatórios.',
				variant: 'destructive',
			});
			return;
		}

		setIsUploading(true);

		try {
			const response = await fetch('/api/files', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					name: fileName,
					description: fileDescription,
					access: fileAccess,
					fileUrl: fileUrl,
					imageUrl: imageUrl || null,
					categoryId: selectedCategoryId,
				}),
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(
					errorData.message ||
						`Erro ao enviar arquivo: ${response.status}`
				);
			}

			const data = await response.json();

			// Atualizar a lista de arquivos
			fetchFiles();

			// Limpar o formulário
			setFileName('');
			setFileUrl('');
			setImageUrl('');
			setFileDescription('');
			setFileAccess('free');
			setPreviewUrl(null);

			toast({
				title: 'Arquivo enviado',
				description: `O arquivo "${fileName}" foi enviado com sucesso.`,
			});
		} catch (error) {
			console.error('Erro ao enviar arquivo:', error);
			toast({
				title: 'Erro',
				description: `Não foi possível enviar o arquivo: ${
					error instanceof Error ? error.message : 'Erro desconhecido'
				}`,
				variant: 'destructive',
			});
		} finally {
			setIsUploading(false);
		}
	};

	const handleDeleteFile = async (fileId: string) => {
		try {
			const response = await fetch(`/api/files/${fileId}`, {
				method: 'DELETE',
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(
					errorData.message ||
						`Erro ao excluir arquivo: ${response.status}`
				);
			}

			// Atualizar a lista de arquivos
			fetchFiles();

			toast({
				title: 'Arquivo removido',
				description: 'O arquivo foi removido com sucesso.',
			});
		} catch (error) {
			console.error('Erro ao excluir arquivo:', error);
			toast({
				title: 'Erro',
				description: `Não foi possível excluir o arquivo: ${
					error instanceof Error ? error.message : 'Erro desconhecido'
				}`,
				variant: 'destructive',
			});
		}
	};

	// Substitua a função handleEditFile por esta versão simplificada:
	// Função para abrir o diálogo de edição
	const handleEditFile = (file: UploadedFile) => {
		setEditingFile(file);
		setIsEditDialogOpen(true);
	};

	// Remova a função handleSaveFileEdit, pois ela não é mais necessária

	// Função para salvar as alterações do arquivo
	// const handleSaveFileEdit = async () => {
	//   if (!editingFile) return

	//   if (!editFileName || !editFileUrl || !editFileDescription || !editCategoryId) {
	//     toast({
	//       title: "Erro",
	//       description: "Por favor, preencha todos os campos obrigatórios.",
	//       variant: "destructive",
	//     })
	//     return
	//   }

	//   setIsEditing(true)

	//   try {
	//     const response = await fetch(`/api/files/${editingFile.id}`, {
	//       method: "PUT",
	//       headers: {
	//         "Content-Type": "application/json",
	//       },
	//       body: JSON.stringify({
	//         name: editFileName,
	//         description: editFileDescription,
	//         access: editFileAccess,
	//         url: editFileUrl,
	//         imageUrl: editImageUrl || null,
	//         categoryId: editCategoryId,
	//       }),
	//     })

	//     if (!response.ok) {
	//       const errorData = await response.json()
	//       throw new Error(errorData.message || `Erro ao atualizar arquivo: ${response.status}`)
	//     }

	//     // Atualizar a lista de arquivos
	//     fetchFiles()

	//     // Fechar o diálogo
	//     setIsEditDialogOpen(false)
	//     setEditingFile(null)

	//     toast({
	//       title: "Arquivo atualizado",
	//       description: `O arquivo "${editFileName}" foi atualizado com sucesso.`,
	//     })
	//   } catch (error) {
	//     console.error("Erro ao atualizar arquivo:", error)
	//     toast({
	//       title: "Erro",
	//       description: `Não foi possível atualizar o arquivo: ${
	//         error instanceof Error ? error.message : "Erro desconhecido"
	//       }`,
	//     })
	//   } finally {
	//     setIsEditing(false)
	//   }
	// }

	// Remova também as funções relacionadas a categorias
	// Remova estas funções:

	// Função para criar uma nova categoria
	// const handleCreateCategory = async () => {
	//   if (!newCategory.name.trim()) {
	//     toast({
	//       title: "Erro",
	//       description: "O nome da categoria é obrigatório.",
	//       variant: "destructive",
	//     })
	//     return
	//   }

	//   setIsCreatingCategory(true)

	//   try {
	//     const response = await fetch("/api/categories", {
	//       method: "POST",
	//       headers: {
	//         "Content-Type": "application/json",
	//       },
	//       body: JSON.stringify(newCategory),
	//     })

	//     if (!response.ok) {
	//       const errorData = await response.json()
	//       throw new Error(errorData.message || `Erro ao criar categoria: ${response.status}`)
	//     }

	//     const data = await response.json()

	//     // Atualizar a lista de categorias
	//     fetchCategories()

	//     // Limpar o formulário e fechar o diálogo
	//     setNewCategory({ name: "", description: "" })
	//     setIsCategoryDialogOpen(false)

	//     toast({
	//       title: "Categoria criada",
	//       description: `A categoria "${newCategory.name}" foi criada com sucesso.`,
	//     })
	//   } catch (error) {
	//     console.error("Erro ao criar categoria:", error)
	//     toast({
	//       title: "Erro",
	//       description: `Não foi possível criar a categoria: ${
	//         error instanceof Error ? error.message : "Erro desconhecido"
	//       }`,
	//     })
	//   } finally {
	//     setIsCreatingCategory(false)
	//   }
	// }

	// Remova também as funções relacionadas a categorias
	// Remova estas funções:

	// Função para abrir o diálogo de edição de categoria
	// const handleEditCategory = (category: Category) => {
	//   setEditingCategory(category)
	//   setEditCategoryName(category.name)
	//   setEditCategoryDescription(category.description)
	//   setIsEditCategoryDialogOpen(true)
	// }

	// Remova também as funções relacionadas a categorias
	// Remova estas funções:

	// Função para salvar as alterações da categoria
	// const handleSaveCategoryEdit = async () => {
	//   if (!editingCategory) return

	//   if (!editCategoryName.trim()) {
	//     toast({
	//       title: "Erro",
	//       description: "O nome da categoria é obrigatório.",
	//       variant: "destructive",
	//     })
	//     return
	//   }

	//   setIsEditingCategory(true)

	//   try {
	//     const response = await fetch(`/api/categories/${editingCategory.id}`, {
	//       method: "PUT",
	//       headers: {
	//         "Content-Type": "application/json",
	//       },
	//       body: JSON.stringify({
	//         name: editCategoryName,
	//         description: editCategoryDescription,
	//       }),
	//     })

	//     if (!response.ok) {
	//       const errorData = await response.json()
	//       throw new Error(errorData.message || `Erro ao atualizar categoria: ${response.status}`)
	//     }

	//     // Atualizar a lista de categorias
	//     fetchCategories()

	//     // Fechar o diálogo
	//     setIsEditCategoryDialogOpen(false)
	//     setEditingCategory(null)

	//     toast({
	//       title: "Categoria atualizada",
	//       description: `A categoria "${editCategoryName}" foi atualizada com sucesso.`,
	//     })
	//   } catch (error) {
	//     console.error("Erro ao atualizar categoria:", error)
	//     toast({
	//       title: "Erro",
	//       description: `Não foi possível atualizar a categoria: ${
	//         error instanceof Error ? error.message : "Erro desconhecido"
	//       }`,
	//     })
	//   } finally {
	//     setIsEditingCategory(false)
	//   }
	// }

	// Remova também as funções relacionadas a categorias
	// Remova estas funções:

	// Função para excluir uma categoria
	// const handleDeleteCategory = async (categoryId: string) => {
	//   try {
	//     const response = await fetch(`/api/categories/${categoryId}`, {
	//       method: "DELETE",
	//     })

	//     if (!response.ok) {
	//       const errorData = await response.json()
	//       throw new Error(errorData.message || `Erro ao excluir categoria: ${response.status}`)
	//     }

	//     // Atualizar a lista de categorias
	//     fetchCategories()

	//     toast({
	//       title: "Categoria removida",
	//       description: "A categoria foi removida com sucesso.",
	//     })
	//   } catch (error) {
	//     console.error("Erro ao excluir categoria:", error)
	//     toast({
	//       title: "Erro",
	//       description: `Não foi possível excluir a categoria: ${
	//         error instanceof Error ? error.message : "Erro desconhecido"
	//       }`,
	//     })
	//   }
	// }

	if (isLoading) {
		return (
			<main className="min-h-screen theme-gradient">
				<div className="container mx-auto px-4 py-16 flex justify-center items-center">
					<div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
				</div>
			</main>
		);
	}

	return (
		<main className="min-h-screen theme-gradient">
			<div className="container mx-auto px-4 py-8">
				<div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
					<div>
						<h1 className="text-3xl font-bold">
							Painel de Administração
						</h1>
						<p className="text-muted-foreground">
							Gerencie usuários e configurações do sistema
						</p>
					</div>
					<Badge className="bg-red-600">
						<Shield className="h-4 w-4 mr-1" /> Administrador
					</Badge>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
					<Link href="/admin/servers">
						<Card className="bg-slate-900/60 border-slate-800 hover:border-slate-700 transition-colors cursor-pointer h-full">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Users className="h-5 w-5 text-blue-500" />{' '}
									Gerenciar Usuários
								</CardTitle>
							</CardHeader>
							<CardContent>
								<CardDescription>
									Gerencie os usuários do sistema.
								</CardDescription>
								<div className="text-2xl font-bold">
									{statistics.totalUsers}
								</div>
								<p className="text-xs text-muted-foreground">
									Total de usuários
								</p>
							</CardContent>
						</Card>
					</Link>

					<Card className="bg-slate-900/60 border-slate-800 hover:border-slate-700 transition-colors cursor-pointer h-full">
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Crown className="h-5 w-5 text-green-500" />{' '}
								Apoiadores
							</CardTitle>
						</CardHeader>
						<CardContent>
							<CardDescription>
								Gerencie os usuários com status de apoiador.
							</CardDescription>
							<div className="text-2xl font-bold">
								{statistics.totalSupporters}
							</div>
							<p className="text-xs text-muted-foreground">
								Total de apoiadores
							</p>
						</CardContent>
					</Card>

					<Card className="bg-slate-900/60 border-slate-800 hover:border-slate-700 transition-colors cursor-pointer h-full">
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Folder className="h-5 w-5 text-amber-500" />{' '}
								Categorias
							</CardTitle>
						</CardHeader>
						<CardContent>
							<CardDescription>
								Número de categorias de arquivos.
							</CardDescription>
							<div className="text-2xl font-bold">
								{statistics.totalCategories || 0}
							</div>
							<p className="text-xs text-muted-foreground">
								Categorias de arquivos
							</p>
						</CardContent>
					</Card>

					<Card className="bg-slate-900/60 border-slate-800 hover:border-slate-700 transition-colors cursor-pointer h-full">
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Download className="h-5 w-5 text-red-500" />{' '}
								Downloads
							</CardTitle>
						</CardHeader>
						<CardContent>
							<CardDescription>
								Total de downloads de arquivos.
							</CardDescription>
							<div className="text-2xl font-bold">
								{statistics.totalDownloads}
							</div>
							<p className="text-xs text-muted-foreground">
								Downloads totais
							</p>
						</CardContent>
					</Card>
				</div>

				<Tabs defaultValue="files">
					<TabsList className="grid w-full grid-cols-5 mb-8">
						<TabsTrigger value="files">
							<File className="h-4 w-4 mr-2" /> Arquivos
						</TabsTrigger>
						<TabsTrigger value="categories">
							<Folder className="h-4 w-4 mr-2" /> Categorias
						</TabsTrigger>
						<TabsTrigger value="users">
							<Users className="h-4 w-4 mr-2" /> Usuários
						</TabsTrigger>
						<TabsTrigger value="premium">
							<Crown className="h-4 w-4 mr-2" /> Gerenciar
							Apoiadores
						</TabsTrigger>
						<TabsTrigger value="settings">
							<Shield className="h-4 w-4 mr-2" /> Configurações
						</TabsTrigger>
					</TabsList>

					<TabsContent value="files">
						<Card>
							<CardHeader>
								<CardTitle>Gerenciamento de Arquivos</CardTitle>
								<CardDescription>
									Compartilhe arquivos com seus usuários
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div className="space-y-4">
										<div className="space-y-2">
											<Label htmlFor="file-name">
												Nome do Arquivo
											</Label>
											<Input
												id="file-name"
												value={fileName}
												onChange={(e) =>
													setFileName(e.target.value)
												}
												placeholder="exemplo.zip"
												disabled={isUploading}
												required
											/>
										</div>

										<div className="space-y-2">
											<Label htmlFor="file-url">
												URL do Arquivo
											</Label>
											<div className="flex gap-2">
												<Input
													id="file-url"
													value={fileUrl}
													onChange={(e) =>
														setFileUrl(
															e.target.value
														)
													}
													placeholder="https://exemplo.com/arquivo.zip"
													disabled={isUploading}
													required
													className="flex-1"
												/>
												<Button
													type="button"
													variant="outline"
													size="icon"
													onClick={() =>
														window.open(
															'https://www.mediafire.com/',
															'_blank'
														)
													}
													title="Upload para MediaFire"
												>
													<LinkIcon className="h-4 w-4" />
												</Button>
											</div>
											<p className="text-xs text-muted-foreground">
												Você pode fazer upload do
												arquivo para serviços como
												MediaFire, Google Drive, etc. e
												colar o link aqui.
											</p>
										</div>

										<div className="space-y-2">
											<Label htmlFor="file-description">
												Descrição
											</Label>
											<Textarea
												id="file-description"
												placeholder="Descreva o conteúdo do arquivo..."
												value={fileDescription}
												onChange={(e) =>
													setFileDescription(
														e.target.value
													)
												}
												disabled={isUploading}
												required
											/>
										</div>

										{/* Adicionar seleção de categoria */}
										<CategorySelector
											value={selectedCategoryId}
											onChange={setSelectedCategoryId}
											disabled={isUploading}
											label="Categoria"
										/>
									</div>

									<div className="space-y-4">
										<div className="space-y-2">
											<Label htmlFor="image-url">
												URL da Imagem de Capa (opcional)
											</Label>
											<div className="flex gap-2">
												<Input
													id="image-url"
													value={imageUrl}
													onChange={(e) =>
														setImageUrl(
															e.target.value
														)
													}
													placeholder="https://exemplo.com/imagem.jpg"
													disabled={isUploading}
													className="flex-1"
												/>
												<Button
													type="button"
													variant="outline"
													size="icon"
													onClick={handlePreviewImage}
													title="Visualizar imagem"
												>
													<ImageIcon className="h-4 w-4" />
												</Button>
											</div>
											<p className="text-xs text-muted-foreground">
												Você pode fazer upload da imagem
												para serviços como ImgBB, Imgur,
												etc. e colar o link aqui.
											</p>
										</div>

										{previewUrl && (
											<div className="mt-2 relative w-full aspect-video bg-slate-100 rounded-md overflow-hidden">
												<img
													src={
														previewUrl ||
														'/placeholder.svg'
													}
													alt="Preview"
													className="w-full h-full object-cover"
													onError={() => {
														toast({
															title: 'Erro',
															description:
																'Não foi possível carregar a imagem. Verifique a URL.',
															variant:
																'destructive',
														});
														setPreviewUrl(null);
													}}
												/>
											</div>
										)}

										<div className="space-y-2">
											<Label htmlFor="file-access">
												Tipo de Acesso
											</Label>
											<Select
												value={fileAccess}
												onValueChange={(
													value: 'free' | 'apoiador'
												) => setFileAccess(value)}
											>
												<SelectTrigger id="file-access">
													<SelectValue placeholder="Selecione o tipo de acesso" />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="free">
														Free (Todos os usuários)
													</SelectItem>
													<SelectItem value="apoiador">
														Apoiadores (Acesso
														exclusivo)
													</SelectItem>
												</SelectContent>
											</Select>
										</div>

										<div className="flex items-center gap-2 mt-8">
											<Button
												onClick={handleFileUpload}
												disabled={
													isUploading ||
													!fileName ||
													!fileUrl ||
													!fileDescription ||
													!selectedCategoryId
												}
												className="w-full"
											>
												{isUploading ? (
													<>
														<div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin mr-2"></div>{' '}
														Enviando...
													</>
												) : (
													<>
														<Upload className="h-4 w-4 mr-2" />{' '}
														Enviar Arquivo
													</>
												)}
											</Button>
										</div>
									</div>
								</div>

								<div className="mt-8">
									<div className="mb-4 relative">
										<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
										<Input
											type="search"
											placeholder="Buscar arquivos..."
											className="pl-8"
											value={fileSearchTerm}
											onChange={(e) =>
												setFileSearchTerm(
													e.target.value
												)
											}
										/>
									</div>

									<div className="rounded-md border">
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>
														Imagem
													</TableHead>
													<TableHead>Nome</TableHead>
													<TableHead>
														Descrição
													</TableHead>
													<TableHead>
														Categoria
													</TableHead>
													<TableHead>
														Acesso
													</TableHead>
													<TableHead>Data</TableHead>
													<TableHead>
														Downloads
													</TableHead>
													<TableHead className="text-right">
														Ações
													</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{filteredFiles.length > 0 ? (
													filteredFiles.map(
														(file) => (
															<TableRow
																key={file.id}
															>
																<TableCell>
																	<div className="w-12 h-12 rounded-md overflow-hidden bg-slate-800 flex items-center justify-center">
																		{file.imageUrl ? (
																			<img
																				src={
																					file.imageUrl ||
																					'/placeholder.svg'
																				}
																				alt={
																					file.name
																				}
																				className="w-full h-full object-cover"
																				onError={(
																					e
																				) => {
																					e.currentTarget.style.display =
																						'none';
																					const parent =
																						e
																							.currentTarget
																							.parentElement;
																					if (
																						parent
																					) {
																						const iconDiv =
																							document.createElement(
																								'div'
																							);
																						iconDiv.className =
																							'flex items-center justify-center h-full w-full';
																						iconDiv.innerHTML =
																							file.type ===
																							'image'
																								? '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="h-6 w-6 text-slate-400"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>'
																								: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="h-6 w-6 text-slate-400"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>';
																						parent.appendChild(
																							iconDiv
																						);
																					}
																				}}
																			/>
																		) : (
																			<div className="flex items-center justify-center h-full w-full">
																				{file.type ===
																				'image' ? (
																					<ImageIcon className="h-6 w-6 text-slate-400" />
																				) : (
																					<FileText className="h-6 w-6 text-slate-400" />
																				)}
																			</div>
																		)}
																	</div>
																</TableCell>
																<TableCell>
																	{file.name}
																</TableCell>
																<TableCell className="max-w-[200px] truncate">
																	{
																		file.description
																	}
																</TableCell>
																<TableCell>
																	{file.categoryName || (
																		<Badge
																			variant="outline"
																			className="bg-slate-950/20 text-slate-400 border-slate-800"
																		>
																			Sem
																			categoria
																		</Badge>
																	)}
																</TableCell>
																<TableCell>
																	{file.access ===
																	'free' ? (
																		<Badge
																			variant="outline"
																			className="bg-green-950/20 text-green-500 border-green-800"
																		>
																			Free
																		</Badge>
																	) : (
																		<Badge className="bg-blue-600">
																			<Crown className="h-3 w-3 mr-1" />{' '}
																			Apoiador
																		</Badge>
																	)}
																</TableCell>
																<TableCell>
																	{
																		file.uploadDate
																	}
																</TableCell>
																<TableCell>
																	{
																		file.downloads
																	}
																</TableCell>
																<TableCell className="text-right">
																	<div className="flex justify-end gap-2">
																		<Button
																			variant="outline"
																			size="sm"
																			onClick={() =>
																				handleEditFile(
																					file
																				)
																			}
																		>
																			<Pencil className="h-4 w-4 mr-2" />{' '}
																			Editar
																		</Button>
																		<a
																			href={
																				file.url
																			}
																			target="_blank"
																			rel="noopener noreferrer"
																		>
																			<Button
																				variant="ghost"
																				size="sm"
																			>
																				<Download className="h-4 w-4 mr-2" />{' '}
																				Download
																			</Button>
																		</a>
																		<Button
																			variant="destructive"
																			size="sm"
																			onClick={() =>
																				handleDeleteFile(
																					file.id
																				)
																			}
																		>
																			<Trash className="h-4 w-4" />
																		</Button>
																	</div>
																</TableCell>
															</TableRow>
														)
													)
												) : (
													<TableRow>
														<TableCell
															colSpan={8}
															className="text-center py-4"
														>
															Nenhum arquivo
															encontrado
														</TableCell>
													</TableRow>
												)}
											</TableBody>
										</Table>
									</div>
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					{/* Nova aba de Categorias */}

					<TabsContent value="categories">
						<CategoriesManagement />
					</TabsContent>

					<TabsContent value="users">
						<Card>
							<CardHeader>
								<CardTitle>Gerenciamento de Usuários</CardTitle>
								<CardDescription>
									Visualize e gerencie todos os usuários do
									sistema
								</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="mb-4 relative">
									<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
									<Input
										type="search"
										placeholder="Buscar por nome ou email..."
										className="pl-8"
										value={searchTerm}
										onChange={(e) =>
											setSearchTerm(e.target.value)
										}
									/>
								</div>

								{isLoadingUsers ? (
									<div className="flex justify-center py-8">
										<div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
									</div>
								) : (
									<div className="rounded-md border">
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>Nome</TableHead>
													<TableHead>Email</TableHead>
													<TableHead>Tipo</TableHead>
													<TableHead>
														Data de Registro
													</TableHead>
													<TableHead>Ações</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{filteredUsers.length > 0 ? (
													filteredUsers.map(
														(user) => (
															<TableRow
																key={user.id}
															>
																<TableCell>
																	{user.name}
																</TableCell>
																<TableCell>
																	{user.email}
																</TableCell>
																<TableCell>
																	{user.role ===
																	'admin' ? (
																		<Badge className="bg-red-600">
																			Admin
																		</Badge>
																	) : user.is_premium ? (
																		<Badge className="bg-blue-600">
																			Apoiador
																		</Badge>
																	) : (
																		<Badge variant="outline">
																			Free
																		</Badge>
																	)}
																</TableCell>
																<TableCell>
																	{
																		user.registeredAt
																	}
																</TableCell>
																<TableCell>
																	<div className="flex gap-2">
																		<Button
																			variant="outline"
																			size="sm"
																		>
																			Editar
																		</Button>
																		<Button
																			variant={
																				user.is_premium
																					? 'destructive'
																					: 'default'
																			}
																			size="sm"
																			onClick={() =>
																				togglePremium(
																					user.id
																				)
																			}
																		>
																			{user.is_premium
																				? 'Remover Apoiador'
																				: 'Adicionar Apoiador'}
																		</Button>
																	</div>
																</TableCell>
															</TableRow>
														)
													)
												) : (
													<TableRow>
														<TableCell
															colSpan={5}
															className="text-center py-4"
														>
															Nenhum usuário
															encontrado
														</TableCell>
													</TableRow>
												)}
											</TableBody>
										</Table>
									</div>
								)}
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="premium">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<Card>
								<CardHeader>
									<CardTitle>Usuários Apoiadores</CardTitle>
									<CardDescription>
										Gerencie os usuários com status de
										apoiador
									</CardDescription>
								</CardHeader>
								<CardContent>
									{isLoadingUsers ? (
										<div className="flex justify-center py-8">
											<div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
										</div>
									) : (
										<div className="space-y-4">
											<div className="rounded-md border">
												<Table>
													<TableHeader>
														<TableRow>
															<TableHead>
																Nome
															</TableHead>
															<TableHead>
																Email
															</TableHead>
															<TableHead>
																Data de Registro
															</TableHead>
															<TableHead>
																Ações
															</TableHead>
														</TableRow>
													</TableHeader>
													<TableBody>
														{users
															.filter(
																(user) =>
																	user.is_premium
															)
															.map((user) => (
																<TableRow
																	key={
																		user.id
																	}
																>
																	<TableCell>
																		{
																			user.name
																		}
																	</TableCell>
																	<TableCell>
																		{
																			user.email
																		}
																	</TableCell>
																	<TableCell>
																		{
																			user.registeredAt
																		}
																	</TableCell>
																	<TableCell>
																		<Button
																			variant="destructive"
																			size="sm"
																			onClick={() =>
																				togglePremium(
																					user.id
																				)
																			}
																		>
																			Remover
																			Apoiador
																		</Button>
																	</TableCell>
																</TableRow>
															))}
														{users.filter(
															(user) =>
																user.is_premium
														).length === 0 && (
															<TableRow>
																<TableCell
																	colSpan={4}
																	className="text-center py-4"
																>
																	Nenhum
																	usuário
																	apoiador
																	encontrado
																</TableCell>
															</TableRow>
														)}
													</TableBody>
												</Table>
											</div>
										</div>
									)}
								</CardContent>
							</Card>

							<Card>
								<CardHeader>
									<CardTitle>
										Estatísticas de Apoiadores
									</CardTitle>
									<CardDescription>
										Visão geral dos usuários apoiadores
									</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="space-y-4">
										<div className="grid grid-cols-2 gap-4">
											<Card>
												<CardContent className="pt-6">
													<div className="text-2xl font-bold">
														{
															users.filter(
																(user) =>
																	user.is_premium
															).length
														}
													</div>
													<p className="text-xs text-muted-foreground">
														Total de apoiadores
													</p>
												</CardContent>
											</Card>
											<Card>
												<CardContent className="pt-6">
													<div className="text-2xl font-bold">
														{users.length > 0
															? (
																	(users.filter(
																		(
																			user
																		) =>
																			user.is_premium
																	).length /
																		users.length) *
																	100
															  ).toFixed(1)
															: '0'}
														%
													</div>
													<p className="text-xs text-muted-foreground">
														Porcentagem de
														apoiadores
													</p>
												</CardContent>
											</Card>
										</div>
									</div>
								</CardContent>
							</Card>
						</div>
					</TabsContent>

					<TabsContent value="settings">
						<Card>
							<CardHeader>
								<CardTitle>Configurações do Sistema</CardTitle>
								<CardDescription>
									Gerencie as configurações globais do sistema
								</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="space-y-4">
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<div className="space-y-2">
											<Label htmlFor="site-name">
												Nome do Site
											</Label>
											<Input
												id="site-name"
												defaultValue="Tools Help rAthena"
											/>
										</div>
										<div className="space-y-2">
											<Label htmlFor="admin-email">
												Email do Administrador
											</Label>
											<Input
												id="admin-email"
												defaultValue=""
												placeholder="admin@seudominio.com"
											/>
										</div>
										<div className="space-y-2">
											<Label htmlFor="maintenance-mode">
												Modo de Manutenção
											</Label>
											<Select defaultValue="off">
												<SelectTrigger id="maintenance-mode">
													<SelectValue placeholder="Selecione uma opção" />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="off">
														Desativado
													</SelectItem>
													<SelectItem value="on">
														Ativado
													</SelectItem>
													<SelectItem value="scheduled">
														Agendado
													</SelectItem>
												</SelectContent>
											</Select>
										</div>
										<div className="space-y-2">
											<Label htmlFor="registration">
												Registro de Novos Usuários
											</Label>
											<Select defaultValue="enabled">
												<SelectTrigger id="registration">
													<SelectValue placeholder="Selecione uma opção" />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="enabled">
														Habilitado
													</SelectItem>
													<SelectItem value="disabled">
														Desabilitado
													</SelectItem>
													<SelectItem value="approval">
														Requer Aprovação
													</SelectItem>
												</SelectContent>
											</Select>
										</div>
									</div>

									<Button className="mt-4">
										Salvar Configurações
									</Button>
								</div>
							</CardContent>
						</Card>
					</TabsContent>
				</Tabs>
			</div>

			{/* Substitua o Dialog de edição de arquivo pelo novo componente */}
			{/* Remova este bloco: */}

			{/* E adicione o novo componente no final do return, antes do fechamento da tag main: */}
			<FileEditDialog
				open={isEditDialogOpen}
				onOpenChange={setIsEditDialogOpen}
				file={editingFile}
				onSuccess={fetchFiles}
			/>

			{/* Remova os modais de categoria do final do componente */}
			{/* Remova estes blocos: */}
		</main>
	);
}
