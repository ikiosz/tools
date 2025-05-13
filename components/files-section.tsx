// 'use client';

// import { Badge } from '@/components/ui/badge';
// import { Button } from '@/components/ui/button';
// import {
// 	Card,
// 	CardContent,
// 	CardDescription,
// 	CardFooter,
// 	CardHeader,
// 	CardTitle,
// } from '@/components/ui/card';
// import { useToast } from '@/hooks/use-toast';
// import {
// 	ArrowRight,
// 	Crown,
// 	Download,
// 	FileText,
// 	ImageIcon,
// 	Lock,
// } from 'lucide-react';
// import { useSession } from 'next-auth/react';
// import Link from 'next/link';
// import { useRouter } from 'next/navigation';
// import { useEffect, useState } from 'react';

// // Tipo para os arquivos
// type UploadedFile = {
// 	id: string;
// 	name: string;
// 	description: string;
// 	access: 'free' | 'apoiador';
// 	url: string;
// 	imageUrl?: string;
// 	type: 'file' | 'image';
// 	uploadDate: string;
// 	downloads: number;
// };

// export function FilesSection() {
// 	const router = useRouter();
// 	const { toast } = useToast();
// 	const [isLoading, setIsLoading] = useState(true);
// 	const { data: session, status } = useSession();
// 	const user = session?.user;
// 	// Dados simulados de arquivos em destaque
// 	const [featuredFiles, setFeaturedFiles] = useState<UploadedFile[]>([
// 		{
// 			id: 'file_1',
// 			name: 'Guia de Instalação rAthena.pdf',
// 			description:
// 				'Guia completo para instalação do emulador rAthena em Windows e Linux',
// 			access: 'free',
// 			url: '#',
// 			imageUrl: '/digital-document-icon.png',
// 			type: 'file',
// 			uploadDate: '10/05/2024',
// 			downloads: 128,
// 		},
// 		{
// 			id: 'file_2',
// 			name: 'Scripts Premium Pack.zip',
// 			description:
// 				'Pacote com 50 scripts premium para NPCs, quests e eventos especiais',
// 			access: 'apoiador',
// 			url: '#',
// 			imageUrl: '/zipper-closeup.png',
// 			type: 'file',
// 			uploadDate: '15/05/2024',
// 			downloads: 45,
// 		},
// 		{
// 			id: 'file_3',
// 			name: 'Mapa Personalizado - Cidade Élfica',
// 			description:
// 				'Mapa personalizado de uma cidade élfica com NPCs e quests',
// 			access: 'apoiador',
// 			url: '#',
// 			imageUrl: '/world-continents.png',
// 			type: 'image',
// 			uploadDate: '20/05/2024',
// 			downloads: 32,
// 		},
// 	]);

// 	useEffect(() => {
// 		// Verificar se o usuário está logado

// 		// Carregar arquivos do localStorage
// 		const savedFiles = localStorage.getItem('user_files');
// 		if (savedFiles) {
// 			setFeaturedFiles(JSON.parse(savedFiles).slice(0, 3)); // Mostrar apenas os 3 primeiros
// 		} else {
// 			setFeaturedFiles([]); // Iniciar com array vazio se não houver arquivos salvos
// 		}

// 		setIsLoading(false);
// 	}, []);

// 	const handleDownload = (file: UploadedFile) => {
// 		// Verificar se o usuário está logado
// 		if (!user) {
// 			toast({
// 				title: 'Login necessário',
// 				description: 'Você precisa estar logado para baixar arquivos.',
// 				variant: 'destructive',
// 			});
// 			router.push('/auth/login');
// 			return;
// 		}

// 		// Verificar se o usuário pode baixar o arquivo
// 		if (file.access === 'apoiador' && (!user || !user.is_premium)) {
// 			toast({
// 				title: 'Acesso restrito',
// 				description:
// 					'Este arquivo está disponível apenas para apoiadores.',
// 				variant: 'destructive',
// 			});
// 			return;
// 		}

// 		// Atualizar contador de downloads
// 		const savedFiles = localStorage.getItem('user_files');
// 		if (savedFiles) {
// 			const allFiles = JSON.parse(savedFiles);
// 			const updatedFiles = allFiles.map((f: UploadedFile) => {
// 				if (f.id === file.id) {
// 					return { ...f, downloads: f.downloads + 1 };
// 				}
// 				return f;
// 			});

// 			localStorage.setItem('user_files', JSON.stringify(updatedFiles));

// 			// Atualizar os arquivos em destaque
// 			setFeaturedFiles(updatedFiles.slice(0, 3));
// 		}

// 		// Simular download
// 		window.open(file.url, '_blank');

// 		toast({
// 			title: 'Download iniciado',
// 			description: `O arquivo "${file.name}" está sendo baixado.`,
// 		});
// 	};

// 	// Não mostrar a seção de arquivos se o usuário não estiver logado
// 	if (!user || isLoading) {
// 		return null;
// 	}

// 	return (
// 		<div className="mb-12">
// 			<div className="flex flex-col md:flex-row justify-between items-center mb-6">
// 				<h2 className="text-2xl font-bold">Arquivos em Destaque</h2>
// 				<Link href="/files">
// 					<Button
// 						variant="outline"
// 						className="flex items-center gap-2"
// 					>
// 						Ver todos os arquivos <ArrowRight className="h-4 w-4" />
// 					</Button>
// 				</Link>
// 			</div>

// 			<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
// 				{featuredFiles.map((file) => (
// 					<Card key={file.id} className="overflow-hidden">
// 						<div className="aspect-video relative bg-slate-800 flex items-center justify-center">
// 							{file.imageUrl ? (
// 								<img
// 									src={file.imageUrl || '/placeholder.svg'}
// 									alt={file.name}
// 									className="w-full h-full object-cover"
// 								/>
// 							) : (
// 								<div className="flex items-center justify-center h-full">
// 									{file.type === 'image' ? (
// 										<ImageIcon className="h-12 w-12 text-slate-500" />
// 									) : (
// 										<FileText className="h-12 w-12 text-slate-500" />
// 									)}
// 								</div>
// 							)}
// 							{file.access === 'apoiador' &&
// 								(!user || !user.is_premium) && (
// 									<div className="absolute inset-0 bg-black/70 flex items-center justify-center">
// 										<Lock className="h-12 w-12 text-amber-500" />
// 										<span className="absolute bottom-4 text-amber-500 font-medium">
// 											Conteúdo para Apoiadores
// 										</span>
// 									</div>
// 								)}
// 						</div>
// 						<CardHeader className="p-2">
// 							<div className="flex justify-between items-start">
// 								<CardTitle className="text-sm">
// 									{file.name}
// 								</CardTitle>
// 								{file.access === 'apoiador' ? (
// 									<Badge className="bg-blue-600">
// 										<Crown className="h-3 w-3 mr-1" />{' '}
// 										Apoiador
// 									</Badge>
// 								) : (
// 									<Badge
// 										variant="outline"
// 										className="bg-green-950/20 text-green-500 border-green-800"
// 									>
// 										Free
// 									</Badge>
// 								)}
// 							</div>
// 							<CardDescription className="text-xs line-clamp-1 mt-0.5">
// 								{file.description}
// 							</CardDescription>
// 						</CardHeader>
// 						<CardContent className="p-2 pt-0">
// 							<div className="flex justify-between text-xs text-muted-foreground">
// 								<span>{file.downloads} downloads</span>
// 							</div>
// 						</CardContent>
// 						<CardFooter className="p-2 pt-0">
// 							<Button
// 								onClick={() => handleDownload(file)}
// 								className="w-full"
// 								variant={
// 									file.access === 'apoiador' &&
// 									(!user || !user.is_premium)
// 										? 'outline'
// 										: 'default'
// 								}
// 								disabled={
// 									file.access === 'apoiador' &&
// 									(!user || !user.is_premium)
// 								}
// 								size="sm"
// 							>
// 								{file.access === 'apoiador' &&
// 								(!user || !user.is_premium) ? (
// 									<>
// 										<Lock className="h-4 w-4 mr-2" />{' '}
// 										Conteúdo para Apoiadores
// 									</>
// 								) : (
// 									<>
// 										<Download className="h-4 w-4 mr-2" />{' '}
// 										Download
// 									</>
// 								)}
// 							</Button>
// 						</CardFooter>
// 					</Card>
// 				))}
// 			</div>
// 		</div>
// 	);
// }
