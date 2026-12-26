import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/Button/Button';
import { Field } from '@/components/Field/Field';
import { FormError } from '@/components/Field/FormError';
import { useRegisterMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import { useAppDispatch } from '@/store';
import { signedIn } from '@/store/session/slice';
import { ageAt, focusFirstError, readForm } from '@/utils/forms';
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
		if (Object.keys(found).length > 0)
			return focusFirstError(event.currentTarget, found);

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
		<>
			<form
				noValidate
				onSubmit={handleSubmit}
				className='flex flex-col gap-5'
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
					<div className='flex items-center gap-3'>
						<input
							id='accepted'
							type='checkbox'
							name='accepted'
							aria-invalid={Boolean(errors.accepted)}
							aria-describedby={errors.accepted && 'accepted-error'}
							className='size-6 shrink-0'
						/>
						<p>
							<label htmlFor='accepted'>Acepto las condiciones de uso</label> (
							<Link
								to='/condiciones'
								target='_blank'
								className='font-bold text-brand-deep underline'
							>
								leerlas
							</Link>
							)
						</p>
					</div>
					{errors.accepted && (
						<p
							id='accepted-error'
							className='mt-1 text-sm font-bold text-danger'
						>
							{errors.accepted}
						</p>
					)}
				</div>
				<FormError error={apiError} />
				<Button
					type='submit'
					busy={isLoading && 'Creando tu cuenta…'}
				>
					Crear cuenta
				</Button>
			</form>
			<p className='mt-6 text-center'>
				¿Ya tenés cuenta?{' '}
				<Link
					to='/login'
					className='font-bold text-brand-deep underline'
				>
					Ingresar
				</Link>
			</p>
		</>
	);
}
