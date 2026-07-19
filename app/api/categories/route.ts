import { queryPool } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET - Listar todas as categorias
export async function GET() {
	try {
		const categories = await queryPool(
			`SELECT id, name, description, created_at FROM file_categories ORDER BY name ASC`
		);

		return NextResponse.json({ success: true, categories });
	} catch (error) {
		console.error('Erro ao buscar categorias:', error);
		return NextResponse.json(
			{ success: false, message: 'Erro ao buscar categorias' },
			{ status: 500 }
		);
	}
}

// POST - Criar uma nova categoria
export async function POST(request: Request) {
	try {
		const { name, description } = await request.json();

		if (!name) {
			return NextResponse.json(
				{ success: false, message: 'Nome da categoria é obrigatório' },
				{ status: 400 }
			);
		}

		const result: any = await queryPool(
			`INSERT INTO file_categories (name, description, created_at) 
       VALUES (?, ?, NOW())`,
			[name, description || '']
		);

		// mysql2 returns results differently than serverless-mysql
		// Get the insertId from the result
		const categoryId = result.insertId;

		return NextResponse.json({
			success: true,
			message: 'Categoria criada com sucesso',
			category: {
				id: categoryId,
				name,
				description: description || '',
				created_at: new Date().toISOString(),
			},
		});
	} catch (error) {
		console.error('Erro ao criar categoria:', error);
		return NextResponse.json(
			{ success: false, message: 'Erro ao criar categoria' },
			{ status: 500 }
		);
	}
}
