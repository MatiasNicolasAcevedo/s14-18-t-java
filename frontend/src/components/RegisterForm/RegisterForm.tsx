import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { Field } from '@/components/Field/Field';
import { FormError } from '@/components/Field/FormError';
import { useRegisterMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import { useAppDispatch } from '@/store';
import { signedIn } from '@/store/session/slice';
import { ageAt, readForm } from '@/utils/forms';
import {
	type FieldErrors,
	PASSWORD_HINT,
	validateRegistration,
} from '@/utils/validation';

export function RegisterForm() {
	const [errors, setErrors] = useState<FieldErrors>({});
	const [register, { isLoading, error }] = useRegisterMutation();
	const dispatch = useAppDispatch();
	const apiError = isApiError(error) ? error : undefined;

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const values = readForm(event.currentTarget);
		const found = validateRegistration(values);
		setErrors(found);
		if (Object.keys(found).length > 0) return;

		const result = await register({
			firstName: values.firstName.trim(),
			lastName: values.lastName.trim(),
			email: values.email.trim(),
			dni: values.dni.trim(),
			password: values.password,
			age: ageAt(values.birthDate),
		});
		if (result.data) dispatch(signedIn(result.data));
		else if (isApiError(result.error)) setErrors(result.error.fields);
	};

	return (
		<div className='flex flex-col items-center justify-center gap-6 bg-[#0c959526] p-6 backdrop-blur-md sm:p-16'>
			<h1 className='w-full max-w-96 text-4xl font-extrabold text-black'>
				Registro
			</h1>
			<form
				noValidate
				onSubmit={handleSubmit}
				className='flex w-full max-w-96 flex-col gap-6'
			>
				<Field
					label='Nombre'
					name='firstName'
					autoComplete='given-name'
					error={errors.firstName}
				/>
				<Field
					label='Apellido'
					name='lastName'
					autoComplete='family-name'
					error={errors.lastName}
				/>
				<Field
					label='Email'
					name='email'
					type='email'
					autoComplete='email'
					error={errors.email}
				/>
				<Field
					label='DNI'
					name='dni'
					inputMode='numeric'
					error={errors.dni}
				/>
				<Field
					label='Fecha de nacimiento'
					name='birthDate'
					type='date'
					autoComplete='bday'
					hint='Aware Gaming es solo para mayores de 18'
					error={errors.birthDate}
				/>
				<Field
					label='Contraseña'
					name='password'
					type='password'
					autoComplete='new-password'
					hint={PASSWORD_HINT}
					error={errors.password}
				/>
				<Field
					label='Repetir contraseña'
					name='repeatPassword'
					type='password'
					autoComplete='new-password'
					error={errors.repeatPassword}
				/>
				<div>
					<label className='flex items-center gap-2 font-bold text-black'>
						<input
							type='checkbox'
							name='accepted'
							aria-describedby={errors.accepted && 'accepted-error'}
						/>
						Acepto los términos y condiciones
					</label>
					{errors.accepted && (
						<p
							id='accepted-error'
							className='text-sm font-semibold text-red-800'
						>
							{errors.accepted}
						</p>
					)}
				</div>
				<FormError error={apiError} />
				<button
					type='submit'
					disabled={isLoading}
					className='h-14 w-full rounded-lg bg-white text-lg font-bold text-black shadow-custom disabled:opacity-60'
				>
					{isLoading ? 'Creando tu cuenta…' : 'Crear cuenta'}
				</button>
			</form>
			<Link
				to='/login'
				className='text-black underline'
			>
				Ya tengo cuenta
			</Link>
		</div>
	);
}
