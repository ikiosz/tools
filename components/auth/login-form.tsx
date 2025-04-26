'use client';

import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, LogIn } from 'lucide-react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LoginForm() {
	const router = useRouter();
	const { toast } = useToast();
	const [isLoading, setIsLoading] = useState(false);
	const [socialLoading, setSocialLoading] = useState<
		'google' | 'discord' | null
	>(null);
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		try {
			const response = await fetch('/api/auth/login', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email, password }),
			});

			const data = await response.json();

			if (response.ok) {
				// Atualiza a sessão via NextAuth
				await signIn('credentials', {
					redirect: false,
					email,
					password,
					callbackUrl: '/',
				});

				toast({
					title: 'Login realizado com sucesso!',
					description: 'Bem-vindo de volta!',
				});
				router.push('/');
				router.refresh(); // Força a atualização do estado de autenticação
			} else {
				toast({
					title: 'Erro ao fazer login',
					description: data.message || 'Email ou senha incorretos.',
					variant: 'destructive',
				});
			}
		} catch (error) {
			toast({
				title: 'Erro ao fazer login',
				description:
					'Ocorreu um erro ao tentar fazer login. Por favor, tente novamente.',
				variant: 'destructive',
			});
		} finally {
			setIsLoading(false);
		}
	};

	const handleSocialLogin = async (provider: 'google' | 'discord') => {
		setSocialLoading(provider);
		try {
			const result = await signIn(provider, {
				callbackUrl: '/',
				redirect: false,
			});

			if (result?.error) {
				toast({
					title: 'Erro no login social',
					description: 'Falha ao autenticar com ' + provider,
					variant: 'destructive',
				});
			}
		} catch (error) {
			toast({
				title: 'Erro no login social',
				description: 'Ocorreu um erro inesperado',
				variant: 'destructive',
			});
		} finally {
			setSocialLoading(null);
		}
	};

	return (
		<Card className="w-full max-w-md mx-auto">
			<CardHeader>
				<CardTitle className="text-2xl">Login</CardTitle>
				<CardDescription>
					Entre com suas credenciais ou redes sociais
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleLogin} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="email">Email</Label>
						<Input
							id="email"
							type="email"
							placeholder="seu@email.com"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							required
						/>
					</div>
					<div className="space-y-2">
						<div className="flex items-center justify-between">
							<Label htmlFor="password">Senha</Label>
							<Link
								href="/auth/forgot-password"
								className="text-sm text-blue-500 hover:text-blue-600"
							>
								Esqueceu a senha?
							</Link>
						</div>
						<Input
							id="password"
							type="password"
							placeholder="••••••••"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
						/>
					</div>
					<Button
						type="submit"
						className="w-full"
						disabled={isLoading}
					>
						{isLoading ? (
							<>
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								Entrando...
							</>
						) : (
							<>
								<LogIn className="mr-2 h-4 w-4" /> Entrar
							</>
						)}
					</Button>
				</form>

				<div className="mt-6">
					<div className="relative">
						<div className="absolute inset-0 flex items-center">
							<span className="w-full border-t" />
						</div>
						<div className="relative flex justify-center text-xs uppercase">
							<span className="bg-background px-2 text-muted-foreground">
								Ou continue com
							</span>
						</div>
					</div>

					<div className="mt-6 grid grid-cols-2 gap-4">
						<Button
							variant="outline"
							type="button"
							className="w-full"
							onClick={() => handleSocialLogin('google')}
							disabled={!!socialLoading}
						>
							{socialLoading === 'google' ? (
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							) : (
								<svg
									className="mr-2 h-4 w-4"
									viewBox="0 0 24 24"
								>
									<path d="M12 0c-6.626..." />
								</svg>
							)}
							Google
						</Button>
						<Button
							variant="outline"
							type="button"
							className="w-full"
							onClick={() => handleSocialLogin('discord')}
							disabled={!!socialLoading}
						>
							{socialLoading === 'discord' ? (
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							) : (
								<svg
									className="mr-2 h-4 w-4"
									viewBox="0 0 24 24"
								>
									<path d="M14.82 4.26..." />
								</svg>
							)}
							Discord
						</Button>
					</div>
				</div>
			</CardContent>
			<CardFooter className="text-center">
				<div className="text-sm">
					<span className="text-muted-foreground">
						Não tem uma conta?{' '}
					</span>
					<Link
						href="/auth/register"
						className="text-blue-500 hover:text-blue-600"
					>
						Registre-se
					</Link>
				</div>
			</CardFooter>
		</Card>
	);
}
