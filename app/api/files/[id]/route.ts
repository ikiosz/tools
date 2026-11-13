import { queryPool } from '@/lib/db';
import { requireAdmin } from '@/lib/require-admin';
import { NextResponse } from 'next/server';

// Função para excluir um arquivo
export async function DELETE(
	request: Request,
	{ params: paramsPromise }: { params: Promise<{ id: string }> }
) {
  const params = await paramsPromise
	try {
		const guard = await requireAdmin();
		if ('response' in guard) return guard.response;

		// Certifique-se de que params está disponível antes de acessar suas propriedades
		if (!params || !params.id) {
			return NextResponse.json(
				{ success: false, message: 'ID do arquivo não fornecido' },
				{ status: 400 }
			);
		}

		const fileId = params.id;

		// Primeiro, obter informações do arquivo para saber o caminho do arquivo físico
		const [file] = (await queryPool('SELECT * FROM files WHERE id = ?', [
			fileId,
		])) as any[];

		if (!file) {
			return NextResponse.json(
				{ success: false, message: 'Arquivo não encontrado' },
				{ status: 404 }
			);
		}

		// Excluir o arquivo do banco de dados
		await queryPool('DELETE FROM files WHERE id = ?', [fileId]);

		// Se estivéssemos em um ambiente de produção, aqui excluiríamos o arquivo físico
		// Mas como estamos em um ambiente de desenvolvimento, vamos apenas simular isso
		console.log(`Arquivo físico seria excluído: ${file.url}`);

		return NextResponse.json({
			success: true,
			message: 'Arquivo excluído com sucesso',
		});
	} catch (error) {
		console.error('Erro ao excluir arquivo:', error);
		return NextResponse.json(
			{ success: false, message: 'Erro ao excluir arquivo' },
			{ status: 500 }
		);
	}
}

// Função para atualizar informações de um arquivo
export async function PUT(
	request: Request,
	{ params: paramsPromise }: { params: Promise<{ id: string }> }
) {
  const params = await paramsPromise
	try {
		const guard = await requireAdmin();
		if ('response' in guard) return guard.response;

		// Certifique-se de que params está disponível antes de acessar suas propriedades
		if (!params || !params.id) {
			return NextResponse.json(
				{ success: false, message: 'ID do arquivo não fornecido' },
				{ status: 400 }
			);
		}

		const fileId = params.id;
		const data = await request.json();
		const { name, description, access, url, imageUrl, category_id } = data;

		// Validar os dados
		if (!name || !description || !access || !url) {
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

		// Atualizar o arquivo no banco de dados
		await queryPool(
			'UPDATE files SET name = ?, description = ?, access = ?, url = ?, image_url = ?, category_id = ? WHERE id = ?',
			[
				name,
				description,
				access,
				url,
				imageUrl,
				category_id || null, // Permite que category_id seja null se não for fornecido
				fileId,
			]
		);

		// Buscar o arquivo atualizado
		const [updatedFile] = (await queryPool(
			`
      SELECT f.*, fc.name as category_name 
      FROM files f
      LEFT JOIN file_categories fc ON f.category_id = fc.id
      WHERE f.id = ?
    `,
			[fileId]
		)) as any[];

		return NextResponse.json({
			success: true,
			message: 'Arquivo atualizado com sucesso',
			file: updatedFile,
		});
	} catch (error) {
		console.error('Erro ao atualizar arquivo:', error);
		return NextResponse.json(
			{ success: false, message: 'Erro ao atualizar arquivo' },
			{ status: 500 }
		);
	}
}
