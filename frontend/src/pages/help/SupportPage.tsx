import { type FormEvent, useState } from 'react';
import { Button } from '@/components/Button/Button';
import { Field, TextArea } from '@/components/Field/Field';
import { FormError } from '@/components/Field/FormError';
import { Notice } from '@/components/Notice/Notice';
import { useAskSupportMutation, useGetProfileQuery } from '@/services/api';
import { isApiError } from '@/services/apiError';
import { focusFirstError, missingFields, readForm } from '@/utils/forms';
import { Helplines } from './Helplines';

const MISSING = {
	subject: 'Escribí un asunto',
	description: 'Escribí tu mensaje',
};

function SupportForm({ email }: { email?: string }) {
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [send, { isLoading, isSuccess, error }] = useAskSupportMutation();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = event.currentTarget;
		const values = readForm(form);
		const found = missingFields(values, MISSING);
		setErrors(found);
		if (Object.keys(found).length > 0) return focusFirstError(form, found);

		const { error } = await send({
			subject: values.subject.trim(),
			description: values.description.trim(),
		});
		if (!error) form.reset();
		else if (isApiError(error)) setErrors(error.fields);
	};

	return (
		<form
			noValidate
			aria-label='Mensaje a soporte'
			onSubmit={handleSubmit}
			className='flex flex-col gap-5 rounded-3xl bg-white p-5 shadow-card sm:p-8'
		>
			<div>
				<h2 className='text-2xl font-black'>Escribirle al equipo</h2>
				<p className='mt-1'>
					Para problemas con tu cuenta o con la app. Te respondemos a{' '}
					<b className='wrap-anywhere'>{email}</b>.
				</p>
			</div>
			<Field
				label='Asunto'
				name='subject'
				maxLength={120}
				error={errors.subject}
			/>
			<TextArea
				label='Mensaje'
				name='description'
				rows={7}
				maxLength={2000}
				error={errors.description}
			/>
			{import.meta.env.MODE === 'demo' && (
				<Notice title='Esto es una demo'>
					<p>
						Tu mensaje no le llega a nadie. Si necesitás ayuda, usá las líneas
						públicas de esta página.
					</p>
				</Notice>
			)}
			<FormError error={isApiError(error) ? error : undefined} />
			<Button
				type='submit'
				variant='solid'
				busy={isLoading && 'Enviando…'}
			>
				Enviar mensaje
			</Button>
			<p
				role='status'
				className='font-bold text-brand-deep'
			>
				{isSuccess &&
					Object.keys(errors).length === 0 &&
					'Recibimos tu mensaje.'}
			</p>
		</form>
	);
}

export default function SupportPage() {
	const { data: user } = useGetProfileQuery();
	return (
		<>
			<title>Ayuda y soporte · Aware Gaming</title>
			<h1 className='mb-6 text-4xl font-black sm:text-5xl'>Ayuda y soporte</h1>
			<div className='grid items-start gap-5 lg:grid-cols-2'>
				<section
					aria-label='Líneas de ayuda'
					className='rounded-3xl bg-white p-5 shadow-card sm:p-8'
				>
					<Helplines />
				</section>
				<SupportForm email={user?.email} />
			</div>
		</>
	);
}
