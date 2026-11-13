import { PageHeader } from '@/components/page-header';
import { SupporterPage } from '@/components/supporter-page';
import { Heart } from 'lucide-react';

export default function PlansPage() {
	return (
		<main className="container">
			<PageHeader
				align="center"
				eyebrow="Apoie o projeto"
				icon={<Heart />}
				title="Seja um apoiador"
				description="Apoie o desenvolvimento do Tools Help rAthena e tenha acesso a recursos exclusivos."
			/>
			<SupporterPage />
		</main>
	);
}
