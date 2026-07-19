import { queryPool } from '@/lib/db';
import { requireAdmin } from '@/lib/require-admin';
import { NextResponse } from 'next/server';

export async function GET() {
	try {
		const guard = await requireAdmin();
		if ('response' in guard) return guard.response;

		const users = await queryPool(
			'SELECT id, name, email, role, is_premium, created_at FROM users ORDER BY created_at DESC'
		);

		return NextResponse.json({ users });
	} catch (error) {
		console.error('Erro ao buscar usuários:', error);
		return NextResponse.json(
			{ error: 'Erro ao buscar usuários' },
			{ status: 500 }
		);
	}
}
