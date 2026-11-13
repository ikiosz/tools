'use client';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { CreditCard, Loader2, Settings, Shield, User } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function SettingsPage() {
	const router = useRouter();
	const { toast } = useToast();
	const [isLoading, setIsLoading] = useState(true);
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const { data: session, status } = useSession();
	const user = session?.user;

	useEffect(() => {
		if (user) {
			setName(user.name || '');
			setEmail(user.email || '');
			setIsLoading(false);
		}
	}, [user]);

	const handleSaveProfile = async () => {
		if (!name || !email) {
			toast({
				title: 'Erro',
				description: 'Por favor, preencha todos os campos.',
				variant: 'destructive',
			});
			return;
		}

		try {
			const response = await fetch(`/api/users/${user?.id}/profile`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ name, email }),
			});

			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(errorData.error || 'Erro ao atualizar perfil');
			}

			const data = await response.json();

			// Deslogar o usuário após a atualização bem-sucedida
			signOut({ redirect: false }).then(() => {
				toast({
					title: 'Perfil atualizado',
					description:
						'Suas informações foram atualizadas com sucesso. Por favor, faça login novamente.',
				});
				router.push('/'); // Redireciona para a página de login
			});
		} catch (error) {
			console.error('Erro ao atualizar perfil:', error);
			toast({
				title: 'Erro',
				description:
					error instanceof Error
						? error.message
						: 'Erro desconhecido ao atualizar perfil',
				variant: 'destructive',
			});
		}
	};

	// Sem sessão: manda para o login (antes ficava num spinner infinito)
	useEffect(() => {
		if (status === 'unauthenticated') router.push('/auth/login');
	}, [status, router]);

	if (status !== 'authenticated') {
		return (
			<main className="container flex justify-center py-24">
				<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
			</main>
		);
	}

	return (
		<main className="container max-w-4xl">
			<div>
				<PageHeader
					eyebrow="Minha conta"
					icon={<Settings />}
					title="Configurações"
					description="Gerencie seu perfil, sua conta e sua assinatura."
				/>

				<Tabs defaultValue="billing" className="space-y-6">
					<TabsList className="h-auto rounded-lg border bg-card/70 p-1">
						{!user?.isOAuth && (
							<>
								<TabsTrigger value="profile">
									<User className="h-4 w-4 mr-2" /> Perfil
								</TabsTrigger>
								<TabsTrigger value="account">
									<Shield className="h-4 w-4 mr-2" /> Conta
								</TabsTrigger>
							</>
						)}
						<TabsTrigger value="billing">
							<CreditCard className="h-4 w-4 mr-2" /> Assinatura
						</TabsTrigger>
					</TabsList>

					<TabsContent value="profile">
						<Card>
							<CardHeader>
								<CardTitle>Informações do Perfil</CardTitle>
								<CardDescription>
									Atualize suas informações pessoais
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="space-y-2">
									<Label htmlFor="name">Nome</Label>
									<Input
										id="name"
										value={name}
										onChange={(e) =>
											setName(e.target.value)
										}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="email">Email</Label>
									<Input
										id="email"
										type="email"
										value={email}
										onChange={(e) =>
											setEmail(e.target.value)
										}
									/>
								</div>
								<Button onClick={handleSaveProfile}>
									Salvar Alterações
								</Button>
							</CardContent>
						</Card>
					</TabsContent>

					{/* Outras TabsContent (Account, Billing) permanecem as mesmas */}
					<TabsContent value="account">
						<Card>
							<CardHeader>
								<CardTitle>Segurança da Conta</CardTitle>
								<CardDescription>
									Gerencie as configurações de segurança da
									sua conta
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="space-y-2">
									<Label htmlFor="current-password">
										Senha Atual
									</Label>
									<Input
										id="current-password"
										type="password"
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="new-password">
										Nova Senha
									</Label>
									<Input id="new-password" type="password" />
								</div>
								<div className="space-y-2">
									<Label htmlFor="confirm-password">
										Confirmar Nova Senha
									</Label>
									<Input
										id="confirm-password"
										type="password"
									/>
								</div>
								<Button>Alterar Senha</Button>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="billing">
						<Card>
							<CardHeader>
								<CardTitle>Detalhes da Assinatura</CardTitle>
								<CardDescription>
									Gerencie sua assinatura e métodos de
									pagamento
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="p-4 border rounded-md">
									<h3 className="font-medium mb-2">
										Plano Atual
									</h3>
									<p className="text-sm">
										{user?.is_premium ? 'Premium' : 'Free'}
									</p>
									{!user?.is_premium && (
										<Button
											className="mt-4"
											onClick={() =>
												router.push('/plans')
											}
										>
											Fazer Upgrade para Premium
										</Button>
									)}
									{user?.is_premium && (
										<div className="mt-4">
											<p className="text-sm text-muted-foreground mb-2">
												Próxima cobrança: 01/05/2025
											</p>
											<Button variant="outline">
												Cancelar Assinatura
											</Button>
										</div>
									)}
								</div>
							</CardContent>
						</Card>
					</TabsContent>
				</Tabs>
			</div>
		</main>
	);
}
