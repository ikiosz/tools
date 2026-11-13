import { queryPool } from '@/lib/db';
import { requireAdmin } from '@/lib/require-admin';
import { NextResponse } from 'next/server';

export async function PUT(
	request: Request,
	{ params: paramsPromise }: { params: Promise<{ id: string }> }
) {
  const params = await paramsPromise
	try {
		const guard = await requireAdmin();
		if ('response' in guard) return guard.response;

		const userId = params.id;

		// Primeiro, verificamos o status atual do usuário
		const [user] = (await queryPool(
			'SELECT is_premium FROM users WHERE id = ?',
			[userId]
		)) as any[];

		if (!user) {
			return NextResponse.json(
				{ error: 'Usuário não encontrado' },
				{ status: 404 }
			);
		}

		// Invertemos o status atual
		const newStatus = user.is_premium ? 0 : 1;

		// Atualizamos o status no banco de dados
		await queryPool('UPDATE users SET is_premium = ? WHERE id = ?', [
			newStatus,
			userId,
		]);

		return NextResponse.json({
			success: true,
			message: `Status de apoiador atualizado com sucesso`,
			is_premium: Boolean(newStatus),
		});
	} catch (error) {
		console.error('Erro ao atualizar status de apoiador:', error);
		return NextResponse.json(
			{ error: 'Erro ao atualizar status de apoiador' },
			{ status: 500 }
		);
	}
}
