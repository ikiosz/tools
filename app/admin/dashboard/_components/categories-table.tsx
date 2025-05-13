'use client';

import { Button } from '@/components/ui/button';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Pencil, Trash } from 'lucide-react';
import { useState } from 'react';

type Category = {
	id: string;
	name: string;
	description: string;
	created_at: string;
	file_count: number;
};

interface CategoriesTableProps {
	categories: Category[];
	onEdit: (category: Category) => void;
	onRefresh: () => void;
}

export function CategoriesTable({
	categories,
	onEdit,
	onRefresh,
}: CategoriesTableProps) {
	const { toast } = useToast();
	const [deletingId, setDeletingId] = useState<string | null>(null);

	const handleDeleteCategory = async (categoryId: string) => {
		try {
			setDeletingId(categoryId);
			const response = await fetch(`/api/categories/${categoryId}`, {
				method: 'DELETE',
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(
					errorData.message ||
						`Erro ao excluir categoria: ${response.status}`
				);
			}

			// Atualizar a lista de categorias
			onRefresh();

			toast({
				title: 'Categoria removida',
				description: 'A categoria foi removida com sucesso.',
			});
		} catch (error) {
			console.error('Erro ao excluir categoria:', error);
			toast({
				title: 'Erro',
				description: `Não foi possível excluir a categoria: ${
					error instanceof Error ? error.message : 'Erro desconhecido'
				}`,
				variant: 'destructive',
			});
		} finally {
			setDeletingId(null);
		}
	};

	return (
		<div className="rounded-md border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Nome</TableHead>
						<TableHead>Descrição</TableHead>
						<TableHead>Arquivos</TableHead>
						<TableHead>Data de Criação</TableHead>
						<TableHead className="text-right">Ações</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{categories.length > 0 ? (
						categories.map((category) => (
							<TableRow key={category.id}>
								<TableCell className="font-medium">
									{category.name}
								</TableCell>
								<TableCell className="max-w-[300px] truncate">
									{category.description || 'Sem descrição'}
								</TableCell>
								<TableCell>
									{category.file_count || 0}
								</TableCell>
								<TableCell>
									{new Date(
										category.created_at
									).toLocaleDateString()}
								</TableCell>
								<TableCell className="text-right">
									<div className="flex justify-end gap-2">
										<Button
											variant="outline"
											size="sm"
											onClick={() => onEdit(category)}
										>
											<Pencil className="h-4 w-4 mr-2" />{' '}
											Editar
										</Button>
										<Button
											variant="destructive"
											size="sm"
											onClick={() =>
												handleDeleteCategory(
													category.id
												)
											}
											disabled={
												category.file_count > 0 ||
												deletingId === category.id
											}
											title={
												category.file_count > 0
													? 'Não é possível excluir categorias com arquivos'
													: 'Excluir categoria'
											}
										>
											{deletingId === category.id ? (
												<div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
											) : (
												<Trash className="h-4 w-4" />
											)}
										</Button>
									</div>
								</TableCell>
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell colSpan={5} className="text-center py-4">
								Nenhuma categoria encontrada
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
