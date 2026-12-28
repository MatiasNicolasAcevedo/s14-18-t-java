import { Link, Navigate, useSearchParams } from 'react-router';
import { buttonStyles } from '@/components/Button/styles';
import { Choice } from '@/components/Choice/Choice';
import { Loading } from '@/components/Loading/Loading';
import { QueryError } from '@/components/Notice/QueryError';
import { Pager } from '@/components/Pager/Pager';
import { useGetPostsQuery } from '@/services/api';
import type { PostCategory } from '@/types/forum';
import { CATEGORIES, CATEGORY_NAMES, isCategory } from './categories';
import { PostList } from './PostList';

const search = (category?: PostCategory, page = 0) =>
	new URLSearchParams({
		...(category && { categoria: category }),
		...(page > 0 && { pagina: String(page + 1) }),
	});

/** La categoría y la página van en la dirección: al volver de un tema, la lista está como estaba. */
export default function ForumPage() {
	const [params, setParams] = useSearchParams();
	const wanted = params.get('categoria');
	const category = isCategory(wanted) ? wanted : undefined;
	const page = Math.max(
		0,
		(Number.parseInt(params.get('pagina') ?? '') || 1) - 1,
	);
	const { data, error, refetch, isFetching } = useGetPostsQuery({
		category,
		page,
	});

	const last = Math.max(0, (data?.totalPages ?? 0) - 1);
	if (data && !isFetching && !error && page > last) {
		return (
			<Navigate
				replace
				to={{ search: String(search(category, last)) }}
			/>
		);
	}

	const show = (next?: PostCategory, nextPage = 0) => {
		setParams(search(next, nextPage));
		window.scrollTo({ top: 0, behavior: 'instant' });
	};

	return (
		<>
			<title>Foro · Aware Gaming</title>
			<div className='mb-5 flex flex-wrap items-center justify-between gap-4'>
				<h1 className='text-4xl font-black sm:text-5xl'>Foro</h1>
				<Link
					to='/foro/nuevo'
					className={buttonStyles('solid')}
				>
					Publicar un tema
				</Link>
			</div>
			<fieldset className='mb-6 flex flex-wrap gap-2'>
				<legend className='sr-only'>Categoría</legend>
				{[undefined, ...CATEGORIES].map(option => (
					<Choice
						key={option ?? 'ALL'}
						name='category'
						checked={option === category}
						onChange={() => show(option)}
						className='border-line bg-white px-4!'
					>
						{option ? CATEGORY_NAMES[option] : 'Todo'}
					</Choice>
				))}
			</fieldset>
			{!data && !error && <Loading />}
			{error && (
				<QueryError
					error={error}
					onRetry={refetch}
				/>
			)}
			{data && !error && (
				<div className={isFetching ? 'opacity-60' : ''}>
					{data.posts.length === 0 && (
						<p className='rounded-3xl bg-white p-6 text-lg shadow-card'>
							Todavía no hay temas acá. Podés publicar el primero.
						</p>
					)}
					<h2 className='sr-only'>Temas</h2>
					<PostList posts={data.posts} />
					{data.totalPages > 1 && (
						<div className='mt-5 rounded-3xl bg-white px-5 pt-1 pb-5 shadow-card'>
							<Pager
								page={data.page}
								totalPages={data.totalPages}
								onChange={next => show(category, next)}
							/>
						</div>
					)}
				</div>
			)}
		</>
	);
}
