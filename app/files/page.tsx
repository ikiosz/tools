import { FilesGrid } from '@/components/files-grid';
import { Footer } from '@/components/footer';
import { Suspense } from 'react';
import Loading from './loading';

export default function FilesPage() {
	return (
		<main className="min-h-screen theme-gradient">
			<div className="container mx-auto px-4 py-8">
				<h1 className="text-3xl font-bold mb-8">Arquivos</h1>
				<Suspense fallback={<Loading />}>
					<FilesGrid />
				</Suspense>
			</div>
			<Footer />
		</main>
	);
}
