'use client';

import type React from 'react';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ImageIcon, LinkIcon, Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CategorySelector } from './category-selector';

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

interface FileEditDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	file: UploadedFile | null;
	onSuccess: () => void;
}

export function FileEditDialog({
	open,
	onOpenChange,
	file,
	onSuccess,
}: FileEditDialogProps) {
	const { toast } = useToast();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [formData, setFormData] = useState({
		name: '',
		url: '',
		imageUrl: '',
		description: '',
		access: 'free' as 'free' | 'apoiador',
		categoryId: '',
	});
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);
	const [isImageLoading, setIsImageLoading] = useState(true);

	// Atualizar os dados do formulário quando o arquivo ou o estado open mudar
	useEffect(() => {
		if (open && file) {
			setFormData({
				name: file.name || '',
				url: file.url || '',
				imageUrl: file.imageUrl || '',
				description: file.description || '',
				access: file.access || 'free',
				categoryId: file.categoryId || '',
			});
			setPreviewUrl(file.imageUrl || null);
			setIsImageLoading(!!file.imageUrl);
		}
	}, [open, file]);

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
		field: keyof typeof formData
	) => {
		setFormData((prev) => ({ ...prev, [field]: e.target.value }));
	};

	const handleSelectChange = (
		field: keyof typeof formData,
		value: string
	) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
	};

	const handlePreviewImage = () => {
		if (formData.imageUrl) {
			setPreviewUrl(formData.imageUrl);
		} else {
			toast({
				title: 'Erro',
				description: 'Por favor, insira uma URL de imagem válida.',
				variant: 'destructive',
			});
		}
	};

	const handleSubmit = async () => {
		if (
			!formData.name ||
			!formData.url ||
			!formData.description ||
			!formData.categoryId
		) {
			toast({
				title: 'Erro',
				description:
					'Por favor, preencha todos os campos obrigatórios.',
				variant: 'destructive',
			});
			return;
		}

		if (!file) return;

		setIsSubmitting(true);

		try {
			const response = await fetch(`/api/files/${file.id}`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					name: formData.name,
					description: formData.description,
					access: formData.access,
					url: formData.url,
					imageUrl: formData.imageUrl || null,
					category_id: formData.categoryId,
				}),
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(
					errorData.message ||
						`Erro ao atualizar arquivo: ${response.status}`
				);
			}

			toast({
				title: 'Arquivo atualizado',
				description: `O arquivo "${formData.name}" foi atualizado com sucesso.`,
			});

			onOpenChange(false);
			onSuccess();
		} catch (error) {
			console.error('Erro ao atualizar arquivo:', error);
			toast({
				title: 'Erro',
				description: `Não foi possível atualizar o arquivo: ${
					error instanceof Error ? error.message : 'Erro desconhecido'
				}`,
				variant: 'destructive',
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Modal
			className="h-[calc(100dvh-80px)]  overflow-y-auto"
			isOpen={open}
			onClose={() => onOpenChange(false)}
			title="Editar Arquivo"
		>
			<div className="grid gap-4 py-4">
				<div className="space-y-2">
					<Label htmlFor="edit-file-name">Nome do Arquivo</Label>
					<Input
						id="edit-file-name"
						value={formData.name}
						onChange={(e) => handleChange(e, 'name')}
						placeholder="exemplo.zip"
						disabled={isSubmitting}
						required
					/>
				</div>
				<div className="space-y-2">
					<Label htmlFor="edit-file-url">URL do Arquivo</Label>
					<div className="flex gap-2">
						<Input
							id="edit-file-url"
							value={formData.url}
							onChange={(e) => handleChange(e, 'url')}
							placeholder="https://exemplo.com/arquivo.zip"
							disabled={isSubmitting}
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
				</div>
				<div className="space-y-2">
					<Label htmlFor="edit-image-url">
						URL da Imagem de Capa (opcional)
					</Label>
					<div className="flex gap-2">
						<Input
							id="edit-image-url"
							value={formData.imageUrl}
							onChange={(e) => handleChange(e, 'imageUrl')}
							placeholder="https://exemplo.com/imagem.jpg"
							disabled={isSubmitting}
							className="flex-1"
						/>
						<Button
							type="button"
							variant="outline"
							size="icon"
							onClick={handlePreviewImage}
							title="Visualizar imagem"
							disabled={isSubmitting}
						>
							<ImageIcon className="h-4 w-4" />
						</Button>
					</div>
				</div>

				{previewUrl && (
					<div
						className="relative w-full bg-slate-100 rounded-md "
						style={{ maxHeight: '300px' }}
					>
						<div
							className="absolute inset-0 flex items-center justify-center bg-slate-100 z-10 transition-opacity duration-200"
							style={{
								opacity: isImageLoading ? 1 : 0,
								pointerEvents: 'auto',
							}}
						>
							<div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
						</div>
						<img
							src={previewUrl || '/placeholder.svg'}
							alt="Preview"
							className="w-full object-contain max-h-[300px]"
							onLoad={() => setIsImageLoading(false)}
							onError={() => {
								toast({
									title: 'Erro',
									description:
										'Não foi possível carregar a imagem. Verifique a URL.',
									variant: 'destructive',
								});
								setPreviewUrl(null);
								setIsImageLoading(false);
							}}
						/>
					</div>
				)}

				<div className="space-y-2">
					<Label htmlFor="edit-file-description">Descrição</Label>
					<Textarea
						id="edit-file-description"
						placeholder="Descreva o conteúdo do arquivo..."
						value={formData.description}
						onChange={(e) => handleChange(e, 'description')}
						disabled={isSubmitting}
						required
						className="min-h-[120px]"
					/>
				</div>

				<CategorySelector
					value={formData.categoryId}
					onChange={(value) =>
						handleSelectChange('categoryId', value)
					}
					disabled={isSubmitting}
					label="Categoria"
				/>

				<div className="space-y-2">
					<Label htmlFor="edit-file-access">Tipo de Acesso</Label>
					<Select
						value={formData.access}
						onValueChange={(value: 'free' | 'apoiador') =>
							handleSelectChange('access', value)
						}
						disabled={isSubmitting}
					>
						<SelectTrigger id="edit-file-access">
							<SelectValue placeholder="Selecione o tipo de acesso" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="free">
								Free (Todos os usuários)
							</SelectItem>
							<SelectItem value="apoiador">
								Apoiadores (Acesso exclusivo)
							</SelectItem>
						</SelectContent>
					</Select>
				</div>

				<div className="flex justify-end gap-2 mt-4">
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isSubmitting}
					>
						<X className="h-4 w-4 mr-2" /> Cancelar
					</Button>
					<Button onClick={handleSubmit} disabled={isSubmitting}>
						{isSubmitting ? (
							<>
								<div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin mr-2"></div>{' '}
								Salvando...
							</>
						) : (
							<>
								<Save className="h-4 w-4 mr-2" /> Salvar
								Alterações
							</>
						)}
					</Button>
				</div>
			</div>
		</Modal>
	);
}
