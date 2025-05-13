'use client';

import type React from 'react';

import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { FolderPlus, Pencil, Save, X } from 'lucide-react';
import { useState } from 'react';

type Category = {
	id: string;
	name: string;
	description: string;
	created_at: string;
	file_count: number;
};

interface CategoryFormDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	category?: Category | null;
	onSuccess: () => void;
}

export function CategoryFormDialog({
	open,
	onOpenChange,
	category,
	onSuccess,
}: CategoryFormDialogProps) {
	const { toast } = useToast();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [formData, setFormData] = useState({
		name: category?.name || '',
		description: category?.description || '',
	});

	const isEditing = !!category;

	// Reset form data when dialog opens/closes or category changes
	useState(() => {
		if (open) {
			setFormData({
				name: category?.name || '',
				description: category?.description || '',
			});
		}
	});

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async () => {
		if (!formData.name.trim()) {
			toast({
				title: 'Erro',
				description: 'O nome da categoria é obrigatório.',
				variant: 'destructive',
			});
			return;
		}

		setIsSubmitting(true);

		try {
			const url = isEditing
				? `/api/categories/${category.id}`
				: '/api/categories';

			const method = isEditing ? 'PUT' : 'POST';

			const response = await fetch(url, {
				method,
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(formData),
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(
					errorData.message ||
						`Erro ao ${isEditing ? 'atualizar' : 'criar'} categoria`
				);
			}

			const data = await response.json();

			toast({
				title: isEditing ? 'Categoria atualizada' : 'Categoria criada',
				description: `A categoria "${formData.name}" foi ${
					isEditing ? 'atualizada' : 'criada'
				} com sucesso.`,
			});

			// Limpar o formulário e fechar o diálogo
			setFormData({ name: '', description: '' });
			onOpenChange(false);
			onSuccess();
		} catch (error) {
			console.error(
				`Erro ao ${isEditing ? 'atualizar' : 'criar'} categoria:`,
				error
			);
			toast({
				title: 'Erro',
				description: `Não foi possível ${
					isEditing ? 'atualizar' : 'criar'
				} a categoria: ${
					error instanceof Error ? error.message : 'Erro desconhecido'
				}`,
				variant: 'destructive',
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[500px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						{isEditing ? (
							<>
								<Pencil className="h-5 w-5" /> Editar Categoria
							</>
						) : (
							<>
								<FolderPlus className="h-5 w-5" /> Nova
								Categoria
							</>
						)}
					</DialogTitle>
				</DialogHeader>
				<div className="grid gap-4 py-4">
					<div className="space-y-2">
						<Label htmlFor="category-name">Nome da Categoria</Label>
						<Input
							id="category-name"
							name="name"
							value={formData.name}
							onChange={handleChange}
							placeholder="Ex: Jogos, Filmes, Documentos"
							disabled={isSubmitting}
							required
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="category-description">
							Descrição (opcional)
						</Label>
						<Textarea
							id="category-description"
							name="description"
							value={formData.description}
							onChange={handleChange}
							placeholder="Descreva o propósito desta categoria..."
							disabled={isSubmitting}
							rows={3}
						/>
					</div>
				</div>
				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isSubmitting}
					>
						<X className="h-4 w-4 mr-2" /> Cancelar
					</Button>
					<Button
						onClick={handleSubmit}
						disabled={isSubmitting || !formData.name.trim()}
					>
						{isSubmitting ? (
							<>
								<div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin mr-2"></div>{' '}
								{isEditing ? 'Salvando...' : 'Criando...'}
							</>
						) : (
							<>
								{isEditing ? (
									<>
										<Save className="h-4 w-4 mr-2" /> Salvar
										Alterações
									</>
								) : (
									<>
										<FolderPlus className="h-4 w-4 mr-2" />{' '}
										Criar Categoria
									</>
								)}
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
