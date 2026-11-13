import { queryPool } from '@/lib/db';
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function PUT(
	request: Request,
	{ params: paramsPromise }: { params: Promise<{ id: string }> }
) {
  const params = await paramsPromise
	try {
		// Await the params object
		const awaitedParams = params;
		const { id: userId } = awaitedParams;

		// Só o próprio usuário ou um admin pode editar este perfil
		const session = await auth();
		if (!session?.user) {
			return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
		}
		if (
			String((session.user as any).id) !== String(userId) &&
			(session.user as any).role !== 'admin'
		) {
			return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
		}

		const { name, email } = await request.json();
		// Validação básica
		if (!name || !email) {
			return NextResponse.json(
				{ error: 'Nome e email são obrigatórios' },
				{ status: 400 }
			);
		}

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
