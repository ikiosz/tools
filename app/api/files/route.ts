import { queryPool } from '@/lib/db';
import { NextResponse } from 'next/server';

// Função para obter todos os arquivos
export async function GET(request: Request) {
	try {
		const { searchParams } = new URL(request.url);
		const access = searchParams.get('access');
		const type = searchParams.get('type');
		const search = searchParams.get('search');
		const categoryId = searchParams.get('category_id');

		// Construir a consulta SQL com base nos parâmetros
		let sql = `
      SELECT f.*, fc.name as category_name 
      FROM files f
      LEFT JOIN file_categories fc ON f.category_id = fc.id
      WHERE 1=1
    `;
		const params: any[] = [];

		if (access) {
			sql += ' AND f.access = ?';
			params.push(access);
		}

		if (type) {
			sql += ' AND f.type = ?';
			params.push(type);
		}

		if (categoryId) {
			sql += ' AND f.category_id = ?';
			params.push(categoryId);
		}

		if (search) {
			sql += ' AND (f.name LIKE ? OR f.description LIKE ?)';
			params.push(`%${search}%`, `%${search}%`);
		}

		sql += ' ORDER BY f.created_at DESC';

		const files = await queryPool(sql, params);

		return NextResponse.json({ success: true, files });
	} catch (error) {
		console.error('Erro ao buscar arquivos:', error);
		return NextResponse.json(
			{ success: false, message: 'Erro ao buscar arquivos' },
			{ status: 500 }
		);
	}
}

// Função para enviar um novo arquivo
export async function POST(request: Request) {
	try {
		const data = await request.json();
		const { name, description, access, fileUrl, imageUrl, category_id } =
			data;

		if (!name || !description || !access || !fileUrl) {
			return NextResponse.json(
				{ success: false, message: 'Dados incompletos' },
				{ status: 400 }
			);
		}

		// Verificar se a categoria existe, se uma categoria foi fornecida
		if (category_id) {
			const [category] = (await queryPool(
				'SELECT id FROM file_categories WHERE id = ?',
				[category_id]
			)) as any[];

			if (!category) {
				return NextResponse.json(
					{ success: false, message: 'Categoria não encontrada' },
					{ status: 404 }
				);
			}
		}

		// Determinar o tipo de arquivo com base na extensão
		const fileExtension = name.split('.').pop()?.toLowerCase() || '';
		const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
		const fileType = imageExtensions.includes(fileExtension)
			? 'image'
			: 'file';

		// URL para a imagem de capa (padrão ou fornecida)
		const finalImageUrl = imageUrl || '/digital-document-icon.png';

		// Inserir o arquivo no banco de dados
		const result = await queryPool(
			`INSERT INTO files 
       (name, description, access, url, image_url, type, category_id, created_at, downloads) 
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), 0)`,
			[
				name,
				description,
				access,
				fileUrl,
				finalImageUrl,
				fileType,
				category_id || null,
			]
		);

		// Obter o ID do arquivo inserido
		const fileId = result.insertId;

		// Obter o nome da categoria se uma categoria foi fornecida
		let categoryName = null;
		if (category_id) {
			const [category] = (await queryPool(
				'SELECT name FROM file_categories WHERE id = ?',
				[category_id]
			)) as any[];
			categoryName = category?.name;
		}

		return NextResponse.json({
			success: true,
			message: 'Arquivo enviado com sucesso',
			file: {
				id: fileId,
				name,
				description,
				access,
				url: fileUrl,
				image_url: finalImageUrl,
				type: fileType,
				category_id: category_id || null,
				category_name: categoryName,
				created_at: new Date().toISOString(),
				downloads: 0,
			},
		});
	} catch (error) {
		console.error('Erro ao enviar arquivo:', error);
		return NextResponse.json(
			{ success: false, message: 'Erro ao enviar arquivo' },
			{ status: 500 }
		);
	}
}
