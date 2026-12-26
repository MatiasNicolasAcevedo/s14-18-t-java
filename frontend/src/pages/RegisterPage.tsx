import { RegisterForm } from '@/components/RegisterForm/RegisterForm';
import { AuthLayout } from './AuthLayout';

export const RegisterPage = () => (
	<AuthLayout title='Registro'>
		<RegisterForm />
	</AuthLayout>
);
