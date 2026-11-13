'use client';

import { PageHeader } from '@/components/page-header';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { Activity, Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function HistoryPage() {
	const router = useRouter();
	const { status } = useSession();

	// Antes redirecionava enquanto a sessão ainda carregava, mandando até
	// usuários logados para o login. Agora só redireciona quando é certeza.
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
			<PageHeader
				eyebrow="Conta"
				icon={<Activity />}
				title="Histórico de atividades"
				description="Histórico de uso das ferramentas."
			/>
			<div className="overflow-hidden rounded-xl border bg-card/70">
				<Table>
					<TableHeader className="bg-muted/50">
						<TableRow>
							<TableHead>Data</TableHead>
							<TableHead>Ferramenta</TableHead>
							<TableHead>Ação</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						<TableRow>
							<TableCell colSpan={3} className="py-12 text-center text-muted-foreground">
								Nenhuma atividade registrada ainda.
							</TableCell>
						</TableRow>
					</TableBody>
				</Table>
			</div>
		</main>
	);
}
