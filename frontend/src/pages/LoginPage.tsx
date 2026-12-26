import { LoginForm } from '@/components/LoginForm/LoginForm';
import { AuthLayout } from './AuthLayout';

export const LoginPage = () => (
	<AuthLayout title='Ingreso'>
		<LoginForm />
	</AuthLayout>
);
