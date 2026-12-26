import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/Button/Button';
import { Field } from '@/components/Field/Field';
import { FormError } from '@/components/Field/FormError';
import { useLoginMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import { useAppDispatch, useAppSelector } from '@/store';
import { signedIn } from '@/store/session/slice';
import { focusFirstError, readForm } from '@/utils/forms';
import { type FieldErrors, validateLogin } from '@/utils/validation';

export function LoginForm() {
	const [errors, setErrors] = useState<FieldErrors>({});
	const [login, { isLoading, error }] = useLoginMutation();
	const expired = useAppSelector(state => state.session.expired);
	const dispatch = useAppDispatch();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const values = readForm(event.currentTarget);
		const found = validateLogin(values);
		setErrors(found);
		if (Object.keys(found).length > 0)
			return focusFirstError(event.currentTarget, found);

		const { data: token } = await login({
			email: values.email.trim(),
			password: values.password,
		});
		// Con sesión, las rutas llevan solas al panel
		if (token) dispatch(signedIn(token));
	};

	return (
		<>
			{expired && !error && (
				<p
					role='status'
					className='mb-6 rounded-xl bg-brand-soft p-3 font-semibold'
				>
					Tu sesión venció. Ingresá de nuevo.
				</p>
			)}
			<form
				noValidate
				onSubmit={handleSubmit}
				className='flex flex-col gap-5'
			>
				<Field
					label='Email'
					name='email'
					type='email'
					autoComplete='email'
					error={errors.email}
				/>
				<Field
					label='Contraseña'
					name='password'
					type='password'
					autoComplete='current-password'
					error={errors.password}
				/>
				<FormError error={isApiError(error) ? error : undefined} />
				<Button
					type='submit'
					busy={isLoading && 'Ingresando…'}
				>
					Iniciar sesión
				</Button>
			</form>
			<p className='mt-6 text-center'>
				¿Primera vez?{' '}
				<Link
					to='/register'
					className='font-bold text-brand-deep underline'
				>
					Crear una cuenta
				</Link>
			</p>
		</>
	);
}
