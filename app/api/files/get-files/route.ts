import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
	try {
		const { searchParams } = new URL(request.url);
		const access = searchParams.get('access');
		const type = searchParams.get('type');
		const search = searchParams.get('search');
		const categoryId = searchParams.get('category_id');

		// Construir a consulta SQL com base nos parâmetros e incluir informações da categoria
		let sql = `
      SELECT f.*, fc.name as category_name, fc.id as category_id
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

		const files = await query(sql, params);

		return NextResponse.json({ success: true, files });
	} catch (error) {
		console.error('Erro ao buscar arquivos:', error);
		return NextResponse.json(
			{ success: false, message: 'Erro ao buscar arquivos' },
			{ status: 500 }
		);
	}
}
