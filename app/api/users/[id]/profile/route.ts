import { queryPool } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function PUT(
	request: Request,
	{ params }: { params: { id: string } }
) {
	try {
		// Await the params object
		const awaitedParams = await params;
		const { id: userId } = awaitedParams;

		const { name, email } = await request.json();
		console.log('ID do usuário:', userId);
		console.log('Dados recebidos:', { name, email });
		// Validação básica
		if (!name || !email) {
			return NextResponse.json(
				{ error: 'Nome e email são obrigatórios' },
				{ status: 400 }
			);
		}

		console.log('Dados recebidos:', { name, email });

		// Verificar se o usuário existe
		const [userExists] = (await queryPool(
			'SELECT id FROM users WHERE id = ?',
			[userId]
		)) as any[];

		if (!userExists) {
			return NextResponse.json(
				{ error: 'Usuário não encontrado' },
				{ status: 404 }
			);
		}

		// Atualizar o perfil no banco de dados
		await queryPool('UPDATE users SET name = ?, email = ? WHERE id = ?', [
			name,
			email,
			userId,
		]);

		return NextResponse.json({
			success: true,
			message: 'Perfil atualizado com sucesso',
			user: {
				id: userId,
				name,
				email,
			},
		});
	} catch (error) {
		console.error('Erro ao atualizar perfil:', error);
		return NextResponse.json(
			{ error: 'Erro ao atualizar perfil' },
			{ status: 500 }
		);
	}
}
