import { LoginForm } from '@/components/auth/login-form';

export default function LoginPage() {
	return (
		<main className="min-h-screen theme-gradient">
			<div className="container mx-auto px-4 py-16">
				<LoginForm />
			</div>
		</main>
	);
}
