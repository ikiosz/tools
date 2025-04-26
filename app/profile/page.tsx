'use client';

import { Footer } from '@/components/footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Crown, Star } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
	const router = useRouter();

	const { data: session, status } = useSession();
	const user = session?.user;

	if (status === 'loading') {
		return (
			<main className="min-h-screen theme-gradient">
				<div className="container mx-auto px-4 py-16 flex justify-center items-center">
					<div className="w-8 h-8 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
				</div>
				<Footer />
			</main>
		);
	}

	return (
		<main className="min-h-screen theme-gradient">
			<div className="container mx-auto px-4 py-8">
				<div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
					<div>
						<h1 className="text-3xl font-bold">
							Perfil de {user?.name}
						</h1>
						<div className="text-muted-foreground">
							{user?.email}
							{user?.is_premium && (
								<Badge className="ml-2 bg-gradient-to-r from-amber-500 to-yellow-300 text-black">
									<Crown className="h-3 w-3 mr-1" /> Premium
								</Badge>
							)}
						</div>
					</div>
					{!user?.is_premium && (
						<Button onClick={() => router.push('/plans')}>
							<Star className="h-4 w-4 mr-2" /> Fazer Upgrade
						</Button>
					)}
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<Card>
						<CardHeader>
							<CardTitle>Informações da Conta</CardTitle>
							<CardDescription>
								Detalhes sobre sua conta
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid grid-cols-1 gap-2">
								<div>
									<span className="text-sm font-medium">
										Nome:
									</span>
									<p>{user?.name}</p>
								</div>
								<div>
									<span className="text-sm font-medium">
										Email:
									</span>
									<p>{user?.email}</p>
								</div>
								<div>
									<span className="text-sm font-medium">
										Tipo de Conta:
									</span>
									<p>
										{user?.is_premium ? 'Premium' : 'Free'}
									</p>
								</div>
								<div>
									<span className="text-sm font-medium">
										Função:
									</span>
									<p>
										{user?.role === 'admin'
											? 'Administrador'
											: 'Usuário'}
									</p>
								</div>
							</div>
							<Button
								variant="outline"
								onClick={() => router.push('/settings')}
							>
								Editar Perfil
							</Button>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Estatísticas de Uso</CardTitle>
							<CardDescription>
								Resumo da sua atividade
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div>
									<span className="text-sm font-medium">
										Ferramentas Utilizadas:
									</span>
									<p>0</p>
								</div>
								<div>
									<span className="text-sm font-medium">
										Scripts Gerados:
									</span>
									<p>0</p>
								</div>
								<div>
									<span className="text-sm font-medium">
										Último Acesso:
									</span>
									<p>{new Date().toLocaleDateString()}</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</main>
	);
}
