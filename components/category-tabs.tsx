'use client';

import { Emulators } from '@/components/category/emulators';
import { FileSection } from '@/components/category/file-section';
import { ServerClients } from '@/components/category/server-clients';
import { ToolsSection } from '@/components/category/tools-section';
import { TutorialSection } from '@/components/category/tutorial-section';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Cpu, FolderDown, Lock, MonitorDown, PlayCircle, Wrench } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';

const TABS = [
	{ value: 'tools', label: 'Ferramentas', icon: Wrench },
	{ value: 'servers', label: 'Cliente oficial', icon: MonitorDown },
	{ value: 'emulators', label: 'Emuladores', icon: Cpu },
	{ value: 'files', label: 'Arquivos', icon: FolderDown },
	{ value: 'tutorial', label: 'Tutoriais', icon: PlayCircle },
] as const;

export function CategoryTabs() {
	const [activeTab, setActiveTab] = useState('tools');
	const { data: session, status } = useSession();
	const user = session?.user;

	// Enquanto a sessão carrega, mostra um esqueleto (antes mostrava
	// "Acesso Restrito" por um instante até para quem estava logado).
	if (status === 'loading') {
		return (
			<div className="space-y-6">
				<div className="h-11 w-full max-w-2xl animate-pulse rounded-lg bg-muted" />
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{Array.from({ length: 6 }).map((_, i) => (
						<div key={i} className="h-[116px] animate-pulse rounded-xl border bg-card/60" />
					))}
				</div>
			</div>
		);
	}

	if (!user) {
		return (
			<div className="relative overflow-hidden rounded-2xl border bg-card/70 px-6 py-14 text-center backdrop-blur-sm">
				<div
					aria-hidden
					className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-[36rem] max-w-full rounded-full bg-primary/15 blur-3xl"
				/>
				<div className="relative mx-auto flex max-w-md flex-col items-center">
					<span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border bg-background">
						<Lock className="h-5 w-5 text-primary" />
					</span>
					<h3 className="text-xl font-bold">Entre para acessar as ferramentas</h3>
					<p className="mt-2 text-sm text-muted-foreground">
						É grátis. Crie sua conta em segundos (ou entre com o Discord) e libere
						todas as ferramentas, downloads e tutoriais.
					</p>
					<div className="mt-6 flex flex-col gap-2 sm:flex-row">
						<Button asChild>
							<Link href="/auth/register">Criar conta grátis</Link>
						</Button>
						<Button variant="outline" asChild>
							<Link href="/auth/login">Fazer login</Link>
						</Button>
					</div>
				</div>
			</div>
		);
	}

	return (
		<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
			<div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
				<TabsList className="h-auto gap-1 rounded-xl border bg-card/70 p-1 backdrop-blur-sm">
					{TABS.map(({ value, label, icon: Icon }) => (
						<TabsTrigger
							key={value}
							value={value}
							className="gap-2 rounded-lg px-4 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
						>
							<Icon className="h-4 w-4" />
							{label}
						</TabsTrigger>
					))}
				</TabsList>
			</div>
			<TabsContent value="tools" className="mt-6">
				<ToolsSection />
			</TabsContent>
			<TabsContent value="servers" className="mt-6">
				<ServerClients />
			</TabsContent>
			<TabsContent value="emulators" className="mt-6">
				<Emulators />
			</TabsContent>
			<TabsContent value="files" className="mt-6">
				<FileSection />
			</TabsContent>
			<TabsContent value="tutorial" className="mt-6">
				<TutorialSection />
			</TabsContent>
		</Tabs>
	);
}
