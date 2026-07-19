import { queryPool } from '@/lib/db';
import { requireAdmin } from '@/lib/require-admin';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
	try {
		const guard = await requireAdmin();
		if ('response' in guard) return guard.response;

		const { name, description, access, fileUrl, imageUrl, categoryId } =
			await request.json();

		if (!name || !description || !access || !fileUrl || !categoryId) {
			return NextResponse.json(
				{ success: false, message: 'Dados incompletos' },
				{ status: 400 }
			);
		}

		// Determine file type based on extension
		const fileExtension = name.split('.').pop()?.toLowerCase() || '';
		const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
		const fileType = imageExtensions.includes(fileExtension)
			? 'image'
			: 'file';

		// Inserir o arquivo no banco de dados (categoria via coluna category_id)
		const result = await queryPool(
			`INSERT INTO files
       (name, description, access, url, image_url, type, category_id, created_at, downloads)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), 0)`,
			[name, description, access, fileUrl, imageUrl || null, fileType, categoryId]
		);

		const fileId = (result as any).insertId;

		return NextResponse.json({
			success: true,
			message: 'Arquivo enviado com sucesso',
			file: {
				id: fileId,
				name,
				description,
				access,
				url: fileUrl,
				image_url: imageUrl,
				type: fileType,
				created_at: new Date().toISOString(),
				downloads: 0,
				category_id: categoryId,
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
