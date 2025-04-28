'use client';
import { ModeToggle } from '@/components/mode-toggle';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
	CreditCard,
	Crown,
	File,
	LogIn,
	LogOut,
	Menu,
	Settings,
	User,
	UserPlus,
} from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import { useTheme } from 'next-themes';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './language-switcher';

export function Navbar() {
	const router = useRouter();
	const pathname = usePathname();
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
	const { data: session, status } = useSession();
	const { theme } = useTheme();
	const [logoSrc, setLogoSrc] = useState('/logo-light.png');
	const { t } = useTranslation();

	useEffect(() => {
		setLogoSrc(theme === 'dark' ? '/logo-new.png' : '/logo-light.png');
	}, [theme]);

	const handleLogout = async () => {
		await signOut({ redirect: false });
		router.push('/');
	};

	if (status === 'loading') {
		return (
			<header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-sm">
				<div className="container flex h-16 items-center justify-between">
					<div className="h-10 w-40 rounded-md bg-muted animate-pulse" />
				</div>
			</header>
		);
	}
	return (
		<header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-sm">
			<div className="container flex h-16 items-center justify-between">
				<div className="flex items-center gap-2">
					<Link href="/" className="flex items-center gap-2">
						<Image
							src={logoSrc || '/placeholder.svg'}
							alt={t('Navbar.logoAlt')}
							width={40}
							height={40}
							className="rounded-md"
						/>
						<span className="text-xl font-bold">
							{t('Navbar.title')}
						</span>
					</Link>
				</div>
				<div className="flex items-center gap-2">
					<nav className="hidden md:flex gap-6">
						<Link
							href="/"
							className={`text-sm font-medium ${
								pathname === '/'
									? 'text-primary'
									: 'text-muted-foreground hover:text-foreground'
							} transition-colors`}
						>
							{t('Navbar.home')}
						</Link>
						<Link
							href="/plans"
							className={`text-sm font-medium ${
								pathname === '/plans'
									? 'text-primary'
									: 'text-muted-foreground hover:text-foreground'
							} transition-colors`}
						>
							{t('Navbar.support')}
						</Link>
						<Link
							href="/about"
							className={`text-sm font-medium ${
								pathname === '/about'
									? 'text-primary'
									: 'text-muted-foreground hover:text-foreground'
							} transition-colors`}
						>
							{t('Navbar.about')}
						</Link>
						<Link
							href="/changelog"
							className={`text-sm font-medium ${
								pathname === '/changelog'
									? 'text-primary'
									: 'text-muted-foreground hover:text-foreground'
							} transition-colors`}
						>
							{t('Navbar.changelog')}
						</Link>
					</nav>
					<LanguageSwitcher />
					<ModeToggle />

					{session?.user ? (
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									variant="outline"
									className="flex items-center gap-2"
								>
									<User className="h-4 w-4" />
									<span className="hidden md:inline">
										{session.user.name}
									</span>
									{session.user.is_premium && (
										<Crown className="h-3 w-3 text-yellow-500" />
									)}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end" className="w-56">
								<DropdownMenuLabel>
									{t('Navbar.myAccount')}
								</DropdownMenuLabel>
								<DropdownMenuSeparator />
								<DropdownMenuGroup>
									<DropdownMenuItem
										onClick={() => router.push('/profile')}
									>
										<User className="h-4 w-4 mr-2" />{' '}
										{t('Navbar.profile')}
									</DropdownMenuItem>
									<DropdownMenuItem
										onClick={() => router.push('/settings')}
									>
										<Settings className="h-4 w-4 mr-2" />{' '}
										{t('Navbar.settings')}
									</DropdownMenuItem>

									{!session.user.is_premium && (
										<DropdownMenuItem
											onClick={() =>
												router.push('/plans')
											}
										>
											<CreditCard className="h-4 w-4 mr-2" />{' '}
											{t('Navbar.becomeSupporter')}
										</DropdownMenuItem>
									)}
								</DropdownMenuGroup>
								<DropdownMenuSeparator />
								{session.user.role === 'admin' && (
									<>
										<DropdownMenuLabel>
											{t('Navbar.administration')}
										</DropdownMenuLabel>
										<DropdownMenuItem
											onClick={() =>
												router.push('/admin/dashboard')
											}
										>
											{t('Navbar.adminPanel')}
										</DropdownMenuItem>
										<DropdownMenuSeparator />
									</>
								)}
								<DropdownMenuItem onClick={handleLogout}>
									<LogOut className="h-4 w-4 mr-2" />{' '}
									{t('Navbar.logout')}
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					) : (
						<div className="hidden md:flex gap-2">
							<Button
								variant="outline"
								onClick={() => router.push('/auth/login')}
							>
								<LogIn className="h-4 w-4 mr-2" />{' '}
								{t('Navbar.login')}
							</Button>
							<Button
								onClick={() => router.push('/auth/register')}
							>
								<UserPlus className="h-4 w-4 mr-2" />{' '}
								{t('Navbar.register')}
							</Button>
						</div>
					)}

					<Button
						variant="ghost"
						size="icon"
						className="md:hidden"
						onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
					>
						<Menu className="h-5 w-5" />
					</Button>
				</div>
			</div>

			{/* Menu móvel */}
			{isMobileMenuOpen && (
				<div className="md:hidden border-t border-border bg-background">
					<div className="container py-4 space-y-4">
						<nav className="flex flex-col space-y-4">
							<Link
								href="/"
								className="text-sm font-medium hover:text-primary transition-colors"
							>
								{t('Navbar.home')}
							</Link>
							<Link
								href="/plans"
								className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
							>
								{t('Navbar.support')}
							</Link>
							<Link
								href="/about"
								className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
							>
								{t('Navbar.about')}
							</Link>
							<Link
								href="/changelog"
								className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
							>
								{t('Navbar.changelog')}
							</Link>
						</nav>

						{session?.user ? (
							<div className="space-y-2">
								<Button
									variant="outline"
									className="w-full justify-start"
									onClick={() => router.push('/profile')}
								>
									<User className="h-4 w-4 mr-2" />{' '}
									{t('Navbar.profile')}
								</Button>
								<Button
									variant="outline"
									className="w-full justify-start"
									onClick={() => router.push('/settings')}
								>
									<Settings className="h-4 w-4 mr-2" />{' '}
									{t('Navbar.settings')}
								</Button>
								<Button
									variant="outline"
									className="w-full justify-start"
									onClick={() => router.push('/files')}
								>
									<File className="h-4 w-4 mr-2" />{' '}
									{t('Navbar.files')}
								</Button>
								{session.user.role === 'admin' && (
									<Button
										variant="outline"
										className="w-full justify-start"
										onClick={() =>
											router.push('/admin/dashboard')
										}
									>
										{t('Navbar.adminPanel')}
									</Button>
								)}
								<Button
									variant="outline"
									className="w-full justify-start"
									onClick={handleLogout}
								>
									<LogOut className="h-4 w-4 mr-2" />{' '}
									{t('Navbar.logout')}
								</Button>
							</div>
						) : (
							<div className="space-y-2">
								<Button
									variant="outline"
									className="w-full"
									onClick={() => router.push('/auth/login')}
								>
									<LogIn className="h-4 w-4 mr-2" />{' '}
									{t('Navbar.login')}
								</Button>
								<Button
									className="w-full"
									onClick={() =>
										router.push('/auth/register')
									}
								>
									<UserPlus className="h-4 w-4 mr-2" />{' '}
									{t('Navbar.register')}
								</Button>
							</div>
						)}
					</div>
				</div>
			)}
		</header>
	);
}
