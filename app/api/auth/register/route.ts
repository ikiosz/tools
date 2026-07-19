import { query } from '@/lib/db';
import { hashPassword } from '@/lib/password';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
	try {
		const { name, email, password } = await request.json();

		// Validação básica de entrada
		if (!name || !email || !password) {
			return NextResponse.json(
				{ success: false, message: 'Dados incompletos' },
				{ status: 400 }
			);
		}

		if (String(password).length < 6) {
			return NextResponse.json(
				{ success: false, message: 'A senha deve ter pelo menos 6 caracteres' },
				{ status: 400 }
			);
		}

		// Verificar se o email já está em uso
		const existingUsers = (await query(
			'SELECT id FROM users WHERE email = ?',
			[email]
		)) as any[];

		if (existingUsers.length > 0) {
			return NextResponse.json(
				{ success: false, message: 'Este email já está em uso' },
				{ status: 400 }
			);
		}

		// Inserir novo usuário com senha hasheada (bcrypt)
		const hashed = await hashPassword(String(password));
		const result = (await query(
			'INSERT INTO users (name, email, password, role, is_premium, created_at) VALUES (?, ?, ?, ?, ?, ?)',
			[name, email, hashed, 'user', 0, new Date()]
		)) as any;

		// Retornar dados do usuário sem token JWT
		return NextResponse.json({
			success: true,
			user: {
				id: result.insertId,
				email,
				name,
				role: 'user',
				is_premium: false,
			},
		});
	} catch (error) {
		console.error('Erro no registro:', error);
		return NextResponse.json(
			{ success: false, message: 'Erro interno do servidor' },
			{ status: 500 }
		);
	}
}
