'use client';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { FolderPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CategoryFormDialog } from './category-form-dialog';

type Category = {
	id: string;
	name: string;
	description: string;
	created_at: string;
	file_count: number;
};

interface CategorySelectorProps {
	value: string;
	onChange: (value: string) => void;
	disabled?: boolean;
	label?: string;
}

export function CategorySelector({
	value,
	onChange,
	disabled = false,
	label = 'Categoria',
}: CategorySelectorProps) {
	const { toast } = useToast();
	const [categories, setCategories] = useState<Category[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);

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

				// Se não houver categoria selecionada e existirem categorias, selecione a primeira
				if (!value && data.categories.length > 0) {
					onChange(data.categories[0].id);
				}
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

	return (
		<div className="space-y-2">
			<div className="flex items-center justify-between">
				<Label htmlFor="category-selector">{label}</Label>
				<Button
					variant="outline"
					size="sm"
					onClick={() => setIsFormDialogOpen(true)}
					disabled={disabled}
				>
					<FolderPlus className="h-4 w-4 mr-1" /> Nova
				</Button>
			</div>
			<Select
				value={value}
				onValueChange={onChange}
				disabled={disabled || isLoading}
			>
				<SelectTrigger id="category-selector">
					<SelectValue
						placeholder={
							isLoading
								? 'Carregando categorias...'
								: 'Selecione uma categoria'
						}
					/>
				</SelectTrigger>
				<SelectContent>
					{categories.map((category) => (
						<SelectItem key={category.id} value={category.id}>
							{category.name}
						</SelectItem>
					))}
				</SelectContent>
			</Select>

			<CategoryFormDialog
				open={isFormDialogOpen}
				onOpenChange={setIsFormDialogOpen}
				category={null}
				onSuccess={fetchCategories}
			/>
		</div>
	);
}
