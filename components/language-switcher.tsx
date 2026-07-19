import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from './ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from './ui/dropdown-menu';

function LanguageSwitcher() {
	const { i18n, t } = useTranslation();

	const changeLanguage = (lng: string) => {
		i18n.changeLanguage(lng);
	};

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="outline" size="icon">
					<Globe className="h-4 w-4" />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				<DropdownMenuItem onClick={() => changeLanguage('pt-BR')}>
					{t('Language.portuguese')}
				</DropdownMenuItem>
				<DropdownMenuItem onClick={() => changeLanguage('en')}>
					{t('Language.english')}
				</DropdownMenuItem>
				<DropdownMenuItem onClick={() => changeLanguage('es')}>
					{t('Language.spanish')}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

export default LanguageSwitcher;
