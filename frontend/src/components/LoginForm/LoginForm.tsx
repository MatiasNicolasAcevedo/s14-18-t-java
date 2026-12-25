import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { Field } from '@/components/Field/Field';
import { FormError } from '@/components/Field/FormError';
import { useLoginMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import { useAppDispatch, useAppSelector } from '@/store';
import { signedIn } from '@/store/session/slice';
import { readForm } from '@/utils/forms';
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
		if (Object.keys(found).length > 0) return;

		const { data: token } = await login({
			email: values.email.trim(),
			password: values.password,
		});
		// Con sesión, las rutas llevan solas al panel
		if (token) dispatch(signedIn(token));
	};

	return (
		<div className='flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0c959526] p-6 backdrop-blur-md sm:p-10'>
			<h1 className='w-full max-w-96 text-4xl font-extrabold text-black'>
				Ingreso
			</h1>
			{expired && !error && (
				<p
					role='status'
					className='w-full max-w-96 rounded-lg bg-white p-3 text-sm text-black'
				>
					Tu sesión venció. Ingresá de nuevo.
				</p>
			)}
			<form
				noValidate
				onSubmit={handleSubmit}
				className='flex w-full max-w-96 flex-col gap-6'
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
				<button
					type='submit'
					disabled={isLoading}
					className='h-14 w-full rounded-lg bg-white text-lg font-bold text-black shadow-custom disabled:opacity-60'
				>
					{isLoading ? 'Ingresando…' : 'Iniciar sesión'}
				</button>
			</form>
			<Link
				to='/register'
				className='text-black underline'
			>
				Crear una cuenta
			</Link>
		</div>
	);
}
