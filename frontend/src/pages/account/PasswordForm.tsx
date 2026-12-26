import { type FormEvent, useState } from 'react';
import { Button } from '@/components/Button/Button';
import { Field } from '@/components/Field/Field';
import { FormError } from '@/components/Field/FormError';
import { useUpdateProfileMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import { focusFirstError, readForm } from '@/utils/forms';
import {
	type FieldErrors,
	PASSWORD_HINT,
	validatePasswordChange,
} from '@/utils/validation';

export function PasswordForm({ userId }: { userId: number }) {
	const [errors, setErrors] = useState<FieldErrors>({});
	const [update, { isLoading, isSuccess, error }] = useUpdateProfileMutation();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = event.currentTarget;
		const { password, currentPassword, repeatPassword } = readForm(form);
		const found = validatePasswordChange({
			password,
			currentPassword,
			repeatPassword,
		});
		setErrors(found);
		if (Object.keys(found).length > 0) return focusFirstError(form, found);

		const { error } = await update({
			id: userId,
			changes: { password, currentPassword },
		});
		if (!error) form.reset();
		else if (isApiError(error)) setErrors(error.fields);
	};

	return (
		<form
			noValidate
			aria-label='Contraseña'
			onSubmit={handleSubmit}
			className='flex flex-col gap-5 rounded-3xl bg-white p-5 shadow-card sm:p-6'
		>
			<h2 className='text-2xl font-black'>Contraseña</h2>
			<Field
				label='Contraseña actual'
				name='currentPassword'
				type='password'
				autoComplete='current-password'
				error={errors.currentPassword}
			/>
			<Field
				label='Contraseña nueva'
				name='password'
				type='password'
				autoComplete='new-password'
				hint={PASSWORD_HINT}
				error={errors.password}
			/>
			<Field
				label='Repetir contraseña nueva'
				name='repeatPassword'
				type='password'
				autoComplete='new-password'
				error={errors.repeatPassword}
			/>
			<FormError error={isApiError(error) ? error : undefined} />
			<Button
				type='submit'
				variant='solid'
				busy={isLoading && 'Cambiando…'}
			>
				Cambiar contraseña
			</Button>
			<p
				role='status'
				className='font-bold text-brand-deep'
			>
				{isSuccess && 'Contraseña cambiada.'}
			</p>
		</form>
	);
}
