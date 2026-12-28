import { type FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '@/components/Button/Button';
import { buttonStyles } from '@/components/Button/styles';
import { Choice } from '@/components/Choice/Choice';
import { Field, TextArea } from '@/components/Field/Field';
import { FormError } from '@/components/Field/FormError';
import { Loading } from '@/components/Loading/Loading';
import { QueryError } from '@/components/Notice/QueryError';
import { useGetPostQuery, useSavePostMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import type { Post } from '@/types/forum';
import { focusFirstError, missingFields, readForm } from '@/utils/forms';
import { CATEGORIES, CATEGORY_NAMES } from './categories';
import { postId } from './postId';

const MISSING = { title: 'Escribí un título', description: 'Escribí el texto' };

function PostForm({ post }: { post?: Post }) {
	const [category, setCategory] = useState(post?.category ?? 'COMMUNITY');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [save, { isLoading, error }] = useSavePostMutation();
	const navigate = useNavigate();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = event.currentTarget;
		const values = readForm(form);
		const found = missingFields(values, MISSING);
		setErrors(found);
		if (Object.keys(found).length > 0) return focusFirstError(form, found);

		const { data, error } = await save({
			id: post?.id,
			draft: {
				title: values.title.trim(),
				description: values.description.trim(),
				category,
			},
		});
		if (data) navigate(`/foro/${data.id}`, { replace: true });
		else if (isApiError(error)) setErrors(error.fields);
	};

	return (
		<form
			noValidate
			onSubmit={handleSubmit}
			className='flex flex-col gap-5 rounded-3xl bg-white p-5 shadow-card sm:p-8'
		>
			<fieldset>
				<legend className='mb-2 font-bold'>Categoría</legend>
				<div className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
					{CATEGORIES.map(option => (
						<Choice
							key={option}
							name='category'
							checked={option === category}
							onChange={() => setCategory(option)}
						>
							{CATEGORY_NAMES[option]}
						</Choice>
					))}
				</div>
			</fieldset>
			<Field
				label='Título'
				name='title'
				maxLength={120}
				defaultValue={post?.title}
				error={errors.title}
			/>
			<TextArea
				label='Texto'
				name='description'
				rows={8}
				maxLength={1000}
				hint='Hasta 1000 caracteres'
				defaultValue={post?.description}
				error={errors.description}
			/>
			<FormError error={isApiError(error) ? error : undefined} />
			<div className='flex flex-wrap gap-3'>
				<Button
					type='submit'
					variant='solid'
					className='max-sm:w-full'
					busy={isLoading && 'Guardando…'}
				>
					{post ? 'Guardar cambios' : 'Publicar'}
				</Button>
				<Link
					to={post ? `/foro/${post.id}` : '/foro'}
					className={buttonStyles('outline', 'max-sm:w-full')}
				>
					Cancelar
				</Link>
			</div>
		</form>
	);
}

/** Escribir un tema nuevo, o corregir uno propio en `/foro/:id/editar`. */
export default function PostFormPage() {
	const { id } = useParams();
	const {
		data: post,
		error,
		refetch,
	} = useGetPostQuery(postId(id), { skip: !id });
	const title = id ? 'Editar tema' : 'Nuevo tema';

	return (
		<div className='mx-auto max-w-3xl'>
			<title>{`${title} · Aware Gaming`}</title>
			<h1 className='mb-2 text-4xl font-black sm:text-5xl'>{title}</h1>
			<p className='mb-6 text-lg'>
				Contá lo tuyo con respeto, sin datos de otras personas ni invitaciones a
				apostar con dinero.
			</p>
			{id && error && (
				<QueryError
					error={error}
					onRetry={refetch}
				/>
			)}
			{id && !post && !error && <Loading />}
			{(!id || post) && <PostForm post={post} />}
		</div>
	);
}
