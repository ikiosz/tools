'use client';

import type React from 'react';

import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { FolderPlus, Loader2 } from 'lucide-react';
import { useState } from 'react';

interface CreateCategoryModalProps {
	onCategoryCreated?: (category: { id: string; name: string }) => void;
}

export function CreateCategoryModal({
	onCategoryCreated,
}: CreateCategoryModalProps) {
	const { toast } = useToast();
	const [open, setOpen] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [formData, setFormData] = useState({
		name: '',
		description: '',
	});

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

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
			const response = await fetch('/api/categories', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(formData),
			});

			const data = await response.json();

			if (data.success) {
				toast({
					title: 'Sucesso',
					description: 'Categoria criada com sucesso!',
				});

				// Limpar o formulário
				setFormData({
					name: '',
					description: '',
				});

				// Fechar o modal
				setOpen(false);

				// Callback para o componente pai
				if (onCategoryCreated) {
					onCategoryCreated({
						id: data.category.id,
						name: data.category.name,
					});
				}
			} else {
				throw new Error(data.message || 'Erro ao criar categoria');
			}
		} catch (error) {
			console.error('Erro ao criar categoria:', error);
			toast({
				title: 'Erro',
				description:
					'Ocorreu um erro ao criar a categoria. Por favor, tente novamente.',
				variant: 'destructive',
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button variant="outline">
					<FolderPlus className="mr-2 h-4 w-4" /> Nova Categoria
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Criar Nova Categoria</DialogTitle>
				</DialogHeader>
				<form onSubmit={handleSubmit} className="space-y-4 py-4">
					<div className="space-y-2">
						<Label htmlFor="modal-name">Nome da Categoria</Label>
						<Input
							id="modal-name"
							name="name"
							value={formData.name}
							onChange={handleChange}
							placeholder="Ex: Jogos, Filmes, Documentos"
							disabled={isSubmitting}
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="modal-description">
							Descrição (opcional)
						</Label>
						<Textarea
							id="modal-description"
							name="description"
							value={formData.description}
							onChange={handleChange}
							placeholder="Descreva o propósito desta categoria..."
							disabled={isSubmitting}
							rows={3}
						/>
					</div>

					<Button
						type="submit"
						disabled={isSubmitting}
						className="w-full"
					>
						{isSubmitting ? (
							<>
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />{' '}
								Criando...
							</>
						) : (
							<>
								<FolderPlus className="mr-2 h-4 w-4" /> Criar
								Categoria
							</>
						)}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
