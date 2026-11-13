import { PageHeader } from '@/components/page-header';
import { SuggestionsGrid } from '@/components/suggestions-grid';
import { Lightbulb } from 'lucide-react';

export default function SuggestionsPage() {
	return (
		<main className="container">
			<PageHeader
				align="center"
				eyebrow="Roadmap"
				icon={<Lightbulb />}
				title="Sugestões e integrações"
				description="Ferramentas e integrações que estamos considerando adicionar. Vote nas suas favoritas ou contribua com o desenvolvimento!"
			/>
			<SuggestionsGrid />
		</main>
	);
}
