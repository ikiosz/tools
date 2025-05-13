import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { queryPool } from '@/lib/db';
import { Edit, FolderPlus, Trash2 } from 'lucide-react';
import Link from 'next/link';

async function getCategories(): Promise<
	{
		id: number;
		name: string;
		description: string;
		created_at: string;
		file_count: number;
	}[]
> {
	try {
		const categories = (await queryPool(
			`SELECT c.id, c.name, c.description, c.created_at, 
	   COUNT(fcr.file_id) as file_count
	   FROM file_categories c
	   LEFT JOIN file_category_relations fcr ON c.id = fcr.category_id
	   GROUP BY c.id
	   ORDER BY c.name ASC`
		)) as {
			id: number;
			name: string;
			description: string;
			created_at: string;
			file_count: number;
		}[];
		return categories;
	} catch (error) {
		console.error('Erro ao buscar categorias:', error);
		return [];
	}
}

export const metadata = {
	title: 'Gerenciar Categorias | Admin',
	description: 'Visualize e gerencie todas as categorias',
};

export default async function CategoriesPage() {
	const categories = await getCategories();

	return (
		<div className="container py-8">
			<div className="flex justify-between items-center mb-6">
				<h1 className="text-2xl font-bold">Gerenciar Categorias</h1>
				<Link href="/admin/categories/new">
					<Button>
						<FolderPlus className="mr-2 h-4 w-4" /> Nova Categoria
					</Button>
				</Link>
			</div>

			{categories.length === 0 ? (
				<Card>
					<CardContent className="flex flex-col items-center justify-center py-8">
						<p className="text-muted-foreground mb-4">
							Nenhuma categoria encontrada
						</p>
						<Link href="/admin/categories/new">
							<Button>
								<FolderPlus className="mr-2 h-4 w-4" /> Criar
								Primeira Categoria
							</Button>
						</Link>
					</CardContent>
				</Card>
			) : (
				<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
					{categories.map((category: any) => (
						<Card key={category.id}>
							<CardHeader className="pb-2">
								<CardTitle className="flex justify-between items-start">
									<span className="truncate">
										{category.name}
									</span>
									<div className="flex gap-1">
										<Button
											variant="ghost"
											size="icon"
											asChild
										>
											<Link
												href={`/admin/categories/edit/${category.id}`}
											>
												<Edit className="h-4 w-4" />
											</Link>
										</Button>
										<Button
											variant="ghost"
											size="icon"
											className="text-destructive"
										>
											<Trash2 className="h-4 w-4" />
										</Button>
									</div>
								</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-sm text-muted-foreground mb-2 line-clamp-2">
									{category.description || 'Sem descrição'}
								</p>
								<div className="flex justify-between text-xs text-muted-foreground">
									<span>
										{new Date(
											category.created_at
										).toLocaleDateString()}
									</span>
									<span>{category.file_count} arquivos</span>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
