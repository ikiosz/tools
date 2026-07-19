'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
	Calendar,
	ChevronLeft,
	ChevronRight,
	ChevronsLeft,
	ChevronsRight,
	Crown,
	Download,
	Eye,
	FileText,
	FileType,
	Hash,
	ImageIcon,
	Lock,
	Search,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Tipo para os arquivos
type UploadedFile = {
	id: string | number;
	name: string;
	description: string;
	access: 'free' | 'apoiador';
	url: string;
	image_url?: string;
	type: 'file' | 'image';
	created_at?: string;
	upload_date?: string;
	downloads: number;
	category_id?: number | null;
	category_name?: string | null;
};

// 2. Add a new type for categories
type Category = {
	id: number;
	name: string;
};

export function FileSection() {
	const router = useRouter();
	const { toast } = useToast();
	const { theme } = useTheme();
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState('');
	const [activeTab, setActiveTab] = useState('all');
	const [files, setFiles] = useState<UploadedFile[]>([]);
	const [downloadingFiles, setDownloadingFiles] = useState<string[]>([]);
	const { data: session, status } = useSession();
	const user = session?.user;
	const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);
	const [mounted, setMounted] = useState(false);

	// Estados para paginação
	const [currentPage, setCurrentPage] = useState(1);
	const [itemsPerPage, setItemsPerPage] = useState(12);

	// 3. Add state for categories and selected category
	const [categories, setCategories] = useState<Category[]>([]);
	const [selectedCategory, setSelectedCategory] = useState<number | null>(
		null
	);

	// Verificar se o componente está montado para evitar problemas de hidratação
	useEffect(() => {
		setMounted(true);
	}, []);

	// 4. Add useEffect to fetch categories when component mounts
	useEffect(() => {
		fetchCategories();
	}, []);

	// 6. Update the useEffect that resets pagination to include selectedCategory
	useEffect(() => {
		// Resetar para a primeira página quando mudar a aba, o termo de busca ou a categoria
		setCurrentPage(1);
	}, [activeTab, searchTerm, selectedCategory]);

	// 8. Update the useEffect that calls fetchFiles to include selectedCategory
	useEffect(() => {
		// Verificar se o usuário está logado
		// Carregar arquivos
		fetchFiles();
	}, [activeTab, selectedCategory]);

	// 5. Add function to fetch categories
	const fetchCategories = async () => {
		try {
			const response = await fetch('/api/categories');
			const data = await response.json();

			if (data.success) {
				setCategories(data.categories);
			} else {
				console.error('Erro ao carregar categorias:', data.message);
			}
		} catch (error) {
			console.error('Erro ao buscar categorias:', error);
		}
	};

	// 7. Update fetchFiles function to include category_id parameter
	const fetchFiles = async () => {
		setIsLoading(true);
		try {
			// Construir parâmetros de consulta com base na aba ativa
			const queryParams = new URLSearchParams();

			if (activeTab === 'free') {
				queryParams.append('access', 'free');
			} else if (activeTab === 'apoiador') {
				queryParams.append('access', 'apoiador');
			}

			if (selectedCategory) {
				queryParams.append('category_id', selectedCategory.toString());
			}

			const response = await fetch(
				`/api/files?${queryParams.toString()}`
			);
			const data = await response.json();

			if (data.success) {
				setFiles(data.files);
			} else {
				toast({
					title: 'Erro ao carregar arquivos',
					description:
						data.message ||
						'Não foi possível carregar os arquivos.',
					variant: 'destructive',
				});
			}
		} catch (error) {
			console.error('Erro ao buscar arquivos:', error);
			toast({
				title: 'Erro ao carregar arquivos',
				description: 'Ocorreu um erro ao tentar carregar os arquivos.',
				variant: 'destructive',
			});
		} finally {
			setIsLoading(false);
		}
	};

	// Formatar data para exibição
	const formatDate = (dateString?: string) => {
		if (!dateString) return 'N/A';

		try {
			// Verificar se a data está no formato esperado (2025-04-28T02:33:23.000Z)
			if (dateString.includes('T')) {
				return new Date(dateString).toLocaleDateString('pt-BR');
			}

			// Se for apenas a data sem hora
			return dateString;
		} catch (error) {
			return dateString;
		}
	};

	// 9. Update the filteredFiles logic to include category filtering
	const filteredFiles = files.filter((file) => {
		// Filtrar por termo de pesquisa
		const matchesSearch =
			file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			file.description.toLowerCase().includes(searchTerm.toLowerCase());

		// Filtrar por tipo de arquivo (aba)
		let matchesTab = true;
		if (activeTab === 'free') matchesTab = file.access === 'free';
		if (activeTab === 'apoiador') matchesTab = file.access === 'apoiador';

		return matchesSearch && matchesTab;
	});

	// Lógica de paginação
	const totalPages = Math.ceil(filteredFiles.length / itemsPerPage);
	const indexOfLastItem = currentPage * itemsPerPage;
	const indexOfFirstItem = indexOfLastItem - itemsPerPage;
	const currentItems = filteredFiles.slice(indexOfFirstItem, indexOfLastItem);

	// Funções de navegação
	const goToPage = (page: number) => {
		if (page < 1) page = 1;
		if (page > totalPages) page = totalPages;
		setCurrentPage(page);
		// Rolar para o topo da lista
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	const handleDownload = async (file: UploadedFile) => {
		// Verificar se o usuário pode baixar o arquivo
		if (file.access === 'apoiador' && (!user || !user.is_premium)) {
			toast({
				title: 'Acesso restrito',
				description:
					'Este arquivo está disponível apenas para apoiadores.',
				variant: 'destructive',
			});
			return;
		}

		// Marcar arquivo como sendo baixado (para mostrar estado de carregamento)
		setDownloadingFiles((prev) => [...prev, file.id.toString()]);

		try {
			// Registrar o download na API
			await fetch('/api/files/download', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ fileId: file.id }),
			});

			// Atualizar o contador de downloads na interface
			setFiles((prevFiles) =>
				prevFiles.map((f) =>
					f.id === file.id ? { ...f, downloads: f.downloads + 1 } : f
				)
			);

			// Iniciar o download
			window.open(file.url, '_blank');

			toast({
				title: 'Download iniciado',
				description: `O arquivo "${file.name}" está sendo baixado.`,
			});
		} catch (error) {
			console.error('Erro ao registrar download:', error);
			toast({
				title: 'Erro ao iniciar download',
				description: 'Ocorreu um erro ao tentar iniciar o download.',
				variant: 'destructive',
			});
		} finally {
			// Remover arquivo da lista de downloads em andamento
			setDownloadingFiles((prev) =>
				prev.filter((id) => id !== file.id.toString())
			);
		}
	};

	// Determinar o tipo de ícone para o arquivo
	const getFileIcon = (file: UploadedFile) => {
		if (file.type === 'image')
			return <ImageIcon className="h-full w-full opacity-30" />;

		// Verificar extensões comuns pelo nome do arquivo
		const fileName = file.name.toLowerCase();
		if (fileName.endsWith('.pdf'))
			return <FileText className="h-full w-full opacity-30" />;
		if (fileName.endsWith('.exe'))
			return <FileType className="h-full w-full opacity-30" />;

		// Ícone padrão
		return <FileText className="h-full w-full opacity-30" />;
	};

	// Renderizar controles de paginação
	const renderPagination = () => {
		if (totalPages <= 1) return null;

		return (
			<div className="flex items-center justify-center mt-8 gap-2">
				<Button
					variant="outline"
					size="icon"
					onClick={() => goToPage(1)}
					disabled={currentPage === 1}
					className="dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
				>
					<ChevronsLeft className="h-4 w-4" />
				</Button>
				<Button
					variant="outline"
					size="icon"
					onClick={() => goToPage(currentPage - 1)}
					disabled={currentPage === 1}
					className="dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
				>
					<ChevronLeft className="h-4 w-4" />
				</Button>

				<div className="flex items-center gap-1 px-2">
					{renderPageNumbers()}
				</div>

				<Button
					variant="outline"
					size="icon"
					onClick={() => goToPage(currentPage + 1)}
					disabled={currentPage === totalPages}
					className="dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
				>
					<ChevronRight className="h-4 w-4" />
				</Button>
				<Button
					variant="outline"
					size="icon"
					onClick={() => goToPage(totalPages)}
					disabled={currentPage === totalPages}
					className="dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
				>
					<ChevronsRight className="h-4 w-4" />
				</Button>
			</div>
		);
	};

	// Renderizar números de página
	const renderPageNumbers = () => {
		const pageNumbers = [];
		const maxVisiblePages = 5;

		let startPage = Math.max(
			1,
			currentPage - Math.floor(maxVisiblePages / 2)
		);
		const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

		if (endPage - startPage + 1 < maxVisiblePages) {
			startPage = Math.max(1, endPage - maxVisiblePages + 1);
		}

		for (let i = startPage; i <= endPage; i++) {
			pageNumbers.push(
				<Button
					key={i}
					variant={currentPage === i ? 'default' : 'outline'}
					size="sm"
					onClick={() => goToPage(i)}
					className={
						currentPage === i
							? 'bg-blue-600 hover:bg-blue-700 text-white'
							: 'dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700 dark:hover:text-white'
					}
				>
					{i}
				</Button>
			);
		}

		return pageNumbers;
	};

	if (isLoading) {
		return (
			<div className="flex justify-center items-center py-12">
				<div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
			</div>
		);
	}

	return (
		<div className="mt-6">
			{/* 10. Add category dropdown to the UI after the search input */}
			{/* Replace the existing <div className="mb-6 relative"> with: */}
			<div className="flex flex-col gap-4 mb-6">
				<div className="relative">
					<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
					<Input
						type="search"
						placeholder="Buscar arquivos..."
						className="pl-8 dark:bg-slate-900/50 dark:border-slate-700 focus:border-blue-500 transition-all"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
					/>
				</div>
				<div className="w-full">
					<div className="text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
						Categorias:
					</div>
					<div className="relative w-full overflow-auto">
						<div className="flex space-x-2 pb-1 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-600">
							<Badge
								variant={
									selectedCategory === null
										? 'default'
										: 'outline'
								}
								className={`cursor-pointer whitespace-nowrap ${
									selectedCategory === null
										? 'bg-blue-600 hover:bg-blue-700'
										: 'hover:bg-gray-100 dark:hover:bg-slate-800'
								}`}
								onClick={() => setSelectedCategory(null)}
							>
								Todas
							</Badge>
							{categories.map((category) => (
								<Badge
									key={category.id}
									variant={
										selectedCategory === category.id
											? 'default'
											: 'outline'
									}
									className={`cursor-pointer whitespace-nowrap ${
										selectedCategory === category.id
											? 'bg-blue-600 hover:bg-blue-700'
											: 'hover:bg-gray-100 dark:hover:bg-slate-800'
									}`}
									onClick={() =>
										setSelectedCategory(category.id)
									}
								>
									{category.name}
								</Badge>
							))}
						</div>
					</div>
				</div>
			</div>

			<Tabs
				defaultValue="all"
				value={activeTab}
				onValueChange={setActiveTab}
			>
				<TabsList className="grid w-full grid-cols-3 mb-8 dark:bg-slate-900/50 bg-gray-100">
					<TabsTrigger
						value="all"
						className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
					>
						Todos
					</TabsTrigger>
					<TabsTrigger
						value="free"
						className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
					>
						Free
					</TabsTrigger>
					<TabsTrigger
						value="apoiador"
						className="data-[state=active]:bg-amber-600 data-[state=active]:text-white"
					>
						Apoiadores
					</TabsTrigger>
				</TabsList>

				<TabsContent value={activeTab}>
					{/* Informação sobre resultados e paginação */}
					<div className="flex justify-between items-center mb-4 text-sm text-slate-500 dark:text-slate-400">
						<div>
							Mostrando {indexOfFirstItem + 1}-
							{Math.min(indexOfLastItem, filteredFiles.length)} de{' '}
							{filteredFiles.length} arquivos
						</div>
						<div className="flex items-center gap-2">
							<span>Itens por página:</span>
							<select
								value={itemsPerPage}
								onChange={(e) => {
									setItemsPerPage(Number(e.target.value));
									setCurrentPage(1);
								}}
								className="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded px-2 py-1 text-sm"
							>
								<option value={12}>12</option>
								<option value={24}>24</option>
								<option value={36}>36</option>
								<option value={48}>48</option>
							</select>
						</div>
					</div>

					{/* Grid de cards com tamanho aumentado (menos colunas = cards mais largos) */}
					<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
						{currentItems.length > 0 ? (
							currentItems.map((file) => (
								<Card
									key={file.id}
									className="overflow-hidden border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 hover:border-blue-500 transition-all duration-300 group"
								>
									<div className="aspect-video relative bg-gray-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden group-hover:brightness-110 transition-all">
										{file.image_url ? (
											<img
												src={
													file.image_url ||
													'/placeholder.svg'
												}
												alt={file.name}
												className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
											/>
										) : (
											<div className="flex items-center justify-center h-full w-full p-6">
												{getFileIcon(file)}
											</div>
										)}
										{file.access === 'apoiador' &&
											(!user || !user.is_premium) && (
												<div className="absolute inset-0 bg-black/70 flex items-center justify-center backdrop-blur-sm">
													<Lock className="h-12 w-12 text-amber-500" />
													<span className="absolute bottom-4 text-amber-500 font-medium">
														Conteúdo para Apoiadores
													</span>
												</div>
											)}
									</div>
									<CardHeader className="p-3">
										<div className="flex justify-between items-start gap-2">
											<CardTitle className="text-sm line-clamp-1">
												{file.name}
											</CardTitle>
											{file.access === 'apoiador' ? (
												<Badge className="bg-amber-600 text-white shrink-0">
													<Crown className="h-3 w-3 mr-1" />{' '}
													Apoiador
												</Badge>
											) : (
												<Badge
													variant="outline"
													className="bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-500 border-green-300 dark:border-green-800 shrink-0"
												>
													Free
												</Badge>
											)}
										</div>
										<CardDescription className="text-xs line-clamp-1 text-gray-500 dark:text-slate-400">
											{file.description}
										</CardDescription>
									</CardHeader>
									<CardContent className="p-3 pt-0">
										<div className="flex justify-between text-xs text-gray-500 dark:text-slate-400">
											<span className="flex items-center gap-1">
												<Calendar className="h-3 w-3" />{' '}
												{formatDate(
													file.created_at ||
														file.upload_date
												)}
											</span>
											<span
												className={`flex items-center gap-1 ${
													downloadingFiles.includes(
														file.id.toString()
													)
														? 'text-blue-500 font-medium'
														: ''
												}`}
											>
												<Hash className="h-3 w-3" />{' '}
												{file.downloads}
											</span>
										</div>
										{/* 11. Add category information to the file card */}
										{file.category_name && (
											<div className="mt-1 text-xs text-gray-500 dark:text-slate-400 truncate">
												<span className="flex items-center gap-1">
													<span className="font-medium">
														Categoria:
													</span>{' '}
													{file.category_name}
												</span>
											</div>
										)}
									</CardContent>
									<CardFooter className="p-3 pt-0">
										{/* Novo design para os botões */}
										<div className="w-full rounded-md overflow-hidden flex">
											<button
												onClick={() =>
													setSelectedFile(file)
												}
												className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 flex items-center justify-center transition-colors text-sm font-medium"
											>
												<Eye className="h-4 w-4 mr-2" />{' '}
												Visualizar
											</button>
											<button
												onClick={() =>
													handleDownload(file)
												}
												disabled={
													(file.access ===
														'apoiador' &&
														(!user ||
															!user.is_premium)) ||
													downloadingFiles.includes(
														file.id.toString()
													)
												}
												className={`flex-1 py-2 px-3 flex items-center justify-center text-sm font-medium transition-colors ${
													file.access ===
														'apoiador' &&
													(!user || !user.is_premium)
														? 'bg-gray-300 dark:bg-slate-700 text-gray-500 dark:text-slate-400 cursor-not-allowed'
														: downloadingFiles.includes(
																file.id.toString()
														  )
														? 'bg-blue-800 text-white'
														: 'bg-green-600 hover:bg-green-700 text-white'
												}`}
											>
												{downloadingFiles.includes(
													file.id.toString()
												) ? (
													<>
														<div className="w-4 h-4 border-2 border-t-white border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin mr-2"></div>
														Baixando...
													</>
												) : file.access ===
														'apoiador' &&
												  (!user ||
														!user.is_premium) ? (
													<>
														<Lock className="h-4 w-4 mr-2" />{' '}
														Bloqueado
													</>
												) : (
													<>
														<Download className="h-4 w-4 mr-2" />{' '}
														Download
													</>
												)}
											</button>
										</div>
									</CardFooter>
								</Card>
							))
						) : (
							<div className="col-span-full flex flex-col items-center justify-center py-12">
								<FileText className="h-16 w-16 text-gray-400 dark:text-slate-500 mb-4" />
								<h3 className="text-xl font-medium mb-2">
									Nenhum arquivo encontrado
								</h3>
								<p className="text-gray-500 dark:text-muted-foreground text-center">
									Não encontramos arquivos correspondentes à
									sua pesquisa.
								</p>
							</div>
						)}
					</div>

					{/* Controles de paginação */}
					{renderPagination()}
				</TabsContent>
			</Tabs>

			{/* Modal de detalhes do arquivo - Mantendo o visual anterior mas corrigindo a responsividade */}
			<Dialog
				open={!!selectedFile}
				onOpenChange={(open) => !open && setSelectedFile(null)}
			>
				<DialogContent className="w-[calc(100vw-2rem)] sm:max-w-md md:max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white">
					<DialogHeader>
						<DialogTitle className="flex items-start justify-between gap-2 text-lg sm:text-xl">
							<span className="text-gray-900 dark:text-white min-w-0 break-words">
								{selectedFile?.name}
							</span>
							{selectedFile?.access === 'apoiador' ? (
								<Badge className="bg-amber-600 text-white shrink-0">
									<Crown className="h-3 w-3 mr-1" /> Apoiador
								</Badge>
							) : (
								<Badge
									variant="outline"
									className="bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-500 border-green-300 dark:border-green-800 shrink-0"
								>
									Free
								</Badge>
							)}
						</DialogTitle>
					</DialogHeader>

					{selectedFile && (
						<div className="grid gap-6">
							{selectedFile.image_url ? (
								<div className="aspect-video bg-gray-100 dark:bg-slate-800 rounded-md overflow-hidden">
									<img
										src={
											selectedFile.image_url ||
											'/placeholder.svg'
										}
										alt={selectedFile.name}
										className="w-full h-full object-cover"
										onError={(e) => {
											e.currentTarget.style.display =
												'none';
											const parent =
												e.currentTarget.parentElement;
											if (parent) {
												parent.innerHTML = `<div class="flex items-center justify-center h-full w-full p-12">${getFileIcon(
													selectedFile
												)}</div>`;
											}
										}}
									/>
								</div>
							) : (
								<div className="aspect-video bg-gray-100 dark:bg-slate-800 rounded-md overflow-hidden flex items-center justify-center p-12">
									{getFileIcon(selectedFile)}
								</div>
							)}

							<div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-lg">
								<h4 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400 flex items-center gap-2">
									<FileText className="h-4 w-4" /> Descrição:
								</h4>
								<div className="text-sm text-gray-700 dark:text-slate-300 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
									{selectedFile.description
										.split('\n')
										.map((line, i) => (
											<p key={i} className="mb-1">
												{line}
											</p>
										))}
								</div>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-lg">
									<h4 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400 flex items-center gap-2">
										<FileType className="h-4 w-4" /> Tipo:
									</h4>
									<p className="text-sm text-gray-700 dark:text-slate-300 capitalize">
										{selectedFile.type}
									</p>
								</div>
								<div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-lg">
									<h4 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400 flex items-center gap-2">
										<Hash className="h-4 w-4" /> Downloads:
									</h4>
									<p className="text-sm text-gray-700 dark:text-slate-300">
										{selectedFile.downloads}
									</p>
								</div>
								<div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-lg">
									<h4 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400 flex items-center gap-2">
										<Calendar className="h-4 w-4" /> Data de
										envio:
									</h4>
									<p className="text-sm text-gray-700 dark:text-slate-300">
										{formatDate(
											selectedFile.created_at ||
												selectedFile.upload_date
										)}
									</p>
								</div>
								<div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-lg">
									<h4 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400 flex items-center gap-2">
										<Crown className="h-4 w-4" /> Acesso:
									</h4>
									<p className="text-sm text-gray-700 dark:text-slate-300 capitalize">
										{selectedFile.access}
									</p>
								</div>
							</div>

							{/* 12. Add category information to the file details modal */}
							{selectedFile?.category_name && (
								<div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-lg col-span-2">
									<h4 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400 flex items-center gap-2">
										<FileType className="h-4 w-4" />{' '}
										Categoria:
									</h4>
									<p className="text-sm text-gray-700 dark:text-slate-300">
										{selectedFile.category_name}
									</p>
								</div>
							)}

							<Separator className="bg-gray-200 dark:bg-slate-700" />

							<DialogFooter>
								<Button
									onClick={() => handleDownload(selectedFile)}
									className="w-full bg-blue-600 hover:bg-blue-700 text-white"
									size="lg"
									disabled={
										(selectedFile.access === 'apoiador' &&
											(!user || !user.is_premium)) ||
										downloadingFiles.includes(
											selectedFile.id.toString()
										)
									}
								>
									{downloadingFiles.includes(
										selectedFile.id.toString()
									) ? (
										<>
											<div className="w-5 h-5 border-2 border-t-white border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin mr-2"></div>
											Baixando...
										</>
									) : selectedFile.access === 'apoiador' &&
									  (!user || !user.is_premium) ? (
										<>
											<Lock className="h-5 w-5 mr-2" />{' '}
											Conteúdo para Apoiadores
										</>
									) : (
										<>
											<Download className="h-5 w-5 mr-2" />{' '}
											Download
										</>
									)}
								</Button>
							</DialogFooter>
						</div>
					)}
				</DialogContent>
			</Dialog>

			{!user?.is_premium && (
				<Card className="mt-8 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Crown className="h-5 w-5 text-amber-500" />{' '}
							Torne-se um Apoiador
						</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="mb-4 text-gray-700 dark:text-white">
							Torne-se um apoiador para ter acesso a todos os
							arquivos exclusivos, incluindo scripts, mapas
							personalizados e muito mais!
						</p>
					</CardContent>
					<CardFooter>
						<a
							href="https://discord.gg/UNKKhdqyHx"
							target="_blank"
							rel="noopener noreferrer"
						>
							<Button className="bg-amber-600 hover:bg-amber-700">
								Seja um Apoiador
							</Button>
						</a>
					</CardFooter>
				</Card>
			)}

			<style jsx global>{`
				.custom-scrollbar::-webkit-scrollbar {
					width: 6px;
				}
				.custom-scrollbar::-webkit-scrollbar-track {
					background: ${theme === 'dark'
						? 'rgba(0, 0, 0, 0.2)'
						: 'rgba(0, 0, 0, 0.05)'};
					border-radius: 4px;
				}
				.custom-scrollbar::-webkit-scrollbar-thumb {
					background: ${theme === 'dark'
						? 'rgba(255, 255, 255, 0.2)'
						: 'rgba(0, 0, 0, 0.2)'};
					border-radius: 4px;
				}
				.custom-scrollbar::-webkit-scrollbar-thumb:hover {
					background: ${theme === 'dark'
						? 'rgba(255, 255, 255, 0.3)'
						: 'rgba(0, 0, 0, 0.3)'};
				}
				.scrollbar-thin::-webkit-scrollbar {
					height: 4px;
				}
				.scrollbar-thin::-webkit-scrollbar-track {
					background: ${theme === 'dark'
						? 'rgba(0, 0, 0, 0.1)'
						: 'rgba(0, 0, 0, 0.05)'};
					border-radius: 4px;
				}
				.scrollbar-thin::-webkit-scrollbar-thumb {
					background: ${theme === 'dark'
						? 'rgba(255, 255, 255, 0.2)'
						: 'rgba(0, 0, 0, 0.2)'};
					border-radius: 4px;
				}
				.scrollbar-thin::-webkit-scrollbar-thumb:hover {
					background: ${theme === 'dark'
						? 'rgba(255, 255, 255, 0.3)'
						: 'rgba(0, 0, 0, 0.3)'};
				}
			`}</style>
		</div>
	);
}
