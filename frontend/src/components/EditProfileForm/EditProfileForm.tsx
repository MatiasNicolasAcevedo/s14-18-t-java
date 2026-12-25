import { type FormEvent, useState } from 'react';
import { toast } from 'react-toastify';
import { Field } from '@/components/Field/Field';
import { FormError } from '@/components/Field/FormError';
import { useUpdateProfileMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import type { User } from '@/types/user';
import { readForm } from '@/utils/forms';
import {
	type FieldErrors,
	PASSWORD_HINT,
	validateProfile,
} from '@/utils/validation';

interface Props {
	user: User;
	onClose: () => void;
}

export function EditProfileForm({ user, onClose }: Props) {
	const [errors, setErrors] = useState<FieldErrors>({});
	const [update, { isLoading, error }] = useUpdateProfileMutation();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const values = readForm(event.currentTarget);
		const found = validateProfile(values);
		setErrors(found);
		if (Object.keys(found).length > 0) return;

		const result = await update({
			id: user.idUser,
			changes: {
				firstName: values.firstName.trim(),
				lastName: values.lastName.trim(),
				dni: values.dni.trim(),
				...(values.password && {
					password: values.password,
					currentPassword: values.currentPassword,
				}),
			},
		});
		if (result.data) {
			toast.success('Datos actualizados');
			onClose();
		} else if (isApiError(result.error)) setErrors(result.error.fields);
	};

	return (
		<section className='flex flex-col gap-4 rounded-[20px] bg-teal-600/20 p-5 backdrop-blur'>
			<h2 className='text-lg font-bold text-gray-900'>Tus datos</h2>
			<form
				noValidate
				onSubmit={handleSubmit}
				className='flex flex-col gap-4'
			>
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
				<Field
					label='Contraseña nueva (opcional)'
					name='password'
					type='password'
					autoComplete='new-password'
					hint={PASSWORD_HINT}
					error={errors.password}
				/>
				<Field
					label='Contraseña actual'
					name='currentPassword'
					type='password'
					autoComplete='current-password'
					hint='Solo si querés cambiarla'
					error={errors.currentPassword}
				/>
				<FormError error={isApiError(error) ? error : undefined} />
				<div className='flex gap-3'>
					<button
						type='button'
						onClick={onClose}
						className='rounded-lg bg-gray-100 px-4 py-2 text-sm font-bold text-gray-800'
					>
						Cancelar
					</button>
					<button
						type='submit'
						disabled={isLoading}
						className='rounded-lg bg-gray-100 px-4 py-2 text-sm font-bold text-gray-800 disabled:opacity-60'
					>
						{isLoading ? 'Guardando…' : 'Guardar'}
					</button>
				</div>
			</form>
		</section>
	);
}
