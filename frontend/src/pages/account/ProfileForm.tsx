import { type FormEvent, useState } from 'react';
import { Button } from '@/components/Button/Button';
import { Field } from '@/components/Field/Field';
import { FormError } from '@/components/Field/FormError';
import { useUpdateProfileMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import type { User } from '@/types/user';
import { focusFirstError, readForm } from '@/utils/forms';
import { type FieldErrors, validateIdentity } from '@/utils/validation';

export function ProfileForm({ user }: { user: User }) {
	const [errors, setErrors] = useState<FieldErrors>({});
	const [update, { isLoading, isSuccess, error }] = useUpdateProfileMutation();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const values = readForm(event.currentTarget);
		const found = validateIdentity(values);
		setErrors(found);
		if (Object.keys(found).length > 0)
			return focusFirstError(event.currentTarget, found);

		const { error } = await update({
			id: user.idUser,
			changes: {
				firstName: values.firstName.trim(),
				lastName: values.lastName.trim(),
				dni: values.dni.trim(),
			},
		});
		if (isApiError(error)) setErrors(error.fields);
	};

	return (
		<form
			noValidate
			aria-label='Tus datos'
			onSubmit={handleSubmit}
			className='flex flex-col gap-5 rounded-3xl bg-white p-5 shadow-card sm:p-6'
		>
			<h2 className='text-2xl font-black'>Tus datos</h2>
			<Field
				label='Nombre'
				name='firstName'
				autoComplete='given-name'
				defaultValue={user.firstName}
				error={errors.firstName}
			/>
			<Field
				label='Apellido'
				name='lastName'
				autoComplete='family-name'
				defaultValue={user.lastName}
				error={errors.lastName}
			/>
			<Field
				label='DNI'
				name='dni'
				inputMode='numeric'
				defaultValue={user.dni}
				error={errors.dni}
			/>
			<FormError error={isApiError(error) ? error : undefined} />
			<Button
				type='submit'
				variant='solid'
				busy={isLoading && 'Guardando…'}
			>
				Guardar datos
			</Button>
			<p
				role='status'
				className='font-bold text-brand-deep'
			>
				{isSuccess && 'Datos guardados.'}
			</p>
		</form>
	);
}
