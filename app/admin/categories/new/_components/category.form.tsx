'use client';

import type React from 'react';

import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { FolderPlus, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function CategoryForm() {
	const router = useRouter();
	const { toast } = useToast();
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

				// Atualizar a lista de categorias (se estiver em uma página de listagem)
				router.refresh();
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
		<Card className="w-full max-w-md mx-auto">
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<FolderPlus className="h-5 w-5" />
					Nova Categoria
				</CardTitle>
			</CardHeader>
			<form onSubmit={handleSubmit}>
				<CardContent className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="name">Nome da Categoria</Label>
						<Input
							id="name"
							name="name"
							value={formData.name}
							onChange={handleChange}
							placeholder="Ex: Jogos, Filmes, Documentos"
							disabled={isSubmitting}
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="description">
							Descrição (opcional)
						</Label>
						<Textarea
							id="description"
							name="description"
							value={formData.description}
							onChange={handleChange}
							placeholder="Descreva o propósito desta categoria..."
							disabled={isSubmitting}
							rows={4}
						/>
					</div>
				</CardContent>

				<CardFooter>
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
				</CardFooter>
			</form>
		</Card>
	);
}
