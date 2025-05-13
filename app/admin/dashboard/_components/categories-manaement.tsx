'use client';

import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { FolderPlus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CategoriesTable } from './categories-table';
import { CategoryFormDialog } from './category-form-dialog';

type Category = {
	id: string;
	name: string;
	description: string;
	created_at: string;
	file_count: number;
};

export function CategoriesManagement() {
	const { toast } = useToast();
	const [categories, setCategories] = useState<Category[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState('');
	const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
	const [selectedCategory, setSelectedCategory] = useState<Category | null>(
		null
	);

	const fetchCategories = async () => {
		setIsLoading(true);
		try {
			const response = await fetch('/api/categories');
			if (!response.ok) {
				throw new Error(
					`Erro ao buscar categorias: ${response.status}`
				);
			}
			const data = await response.json();
			if (data.success && Array.isArray(data.categories)) {
				setCategories(data.categories);
			}
		} catch (error) {
			console.error('Erro ao buscar categorias:', error);
			toast({
				title: 'Erro',
				description: 'Não foi possível carregar a lista de categorias.',
				variant: 'destructive',
			});
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchCategories();
	}, []);

	const handleCreateCategory = () => {
		setSelectedCategory(null);
		setIsFormDialogOpen(true);
	};

	const handleEditCategory = (category: Category) => {
		setSelectedCategory(category);
		setIsFormDialogOpen(true);
	};

	const filteredCategories = categories.filter(
		(category) =>
			category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			category.description
				.toLowerCase()
				.includes(searchTerm.toLowerCase())
	);

	return (
		<Card>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
				<div>
					<CardTitle>Gerenciamento de Categorias</CardTitle>
					<CardDescription>
						Organize seus arquivos em categorias
					</CardDescription>
				</div>
				<Button onClick={handleCreateCategory}>
					<FolderPlus className="h-4 w-4 mr-2" /> Nova Categoria
				</Button>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="mb-4 relative">
					<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
					<Input
						type="search"
						placeholder="Buscar categorias..."
						className="pl-8"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
					/>
				</div>

				{isLoading ? (
					<div className="flex justify-center py-8">
						<div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
					</div>
				) : (
					<CategoriesTable
						categories={filteredCategories}
						onEdit={handleEditCategory}
						onRefresh={fetchCategories}
					/>
				)}
			</CardContent>

			<CategoryFormDialog
				open={isFormDialogOpen}
				onOpenChange={setIsFormDialogOpen}
				category={selectedCategory}
				onSuccess={fetchCategories}
			/>
		</Card>
	);
}
