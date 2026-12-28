import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '@/components/Button/Button';
import { buttonStyles } from '@/components/Button/styles';
import { ConfirmDelete } from '@/components/Dialog/ConfirmDelete';
import { FormError } from '@/components/Field/FormError';
import { Icon } from '@/components/Icon/Icon';
import { Loading } from '@/components/Loading/Loading';
import { QueryError } from '@/components/Notice/QueryError';
import {
	useDeletePostMutation,
	useGetPostQuery,
	useGetProfileQuery,
	useLikePostMutation,
} from '@/services/api';
import { isApiError } from '@/services/apiError';
import { Byline } from './Byline';
import { CATEGORY_NAMES } from './categories';
import { Comments } from './Comments';
import { canDelete, isMine } from './permissions';
import { postId } from './postId';

export default function PostPage() {
	const id = postId(useParams().id);
	const { data: user } = useGetProfileQuery();
	const [remove, removing] = useDeletePostMutation();
	const { data: post, error, refetch } = useGetPostQuery(id);
	const [like, liking] = useLikePostMutation();
	const [confirming, setConfirming] = useState(false);
	const navigate = useNavigate();

	const confirmDelete = async () => {
		const { error } = await remove(id);
		if (!error) navigate('/foro', { replace: true });
	};

	return (
		<div className='mx-auto max-w-3xl'>
			<Link
				to='/foro'
				className='mb-2 inline-block py-2 font-bold text-brand-deep underline'
			>
				Todos los temas
			</Link>
			{!post && !error && <Loading />}
			{!post && error && (
				<QueryError
					error={error}
					onRetry={refetch}
				/>
			)}
			{post && user && (
				<>
					<title>{`${post.title} · Aware Gaming`}</title>
					<article className='rounded-3xl bg-white p-5 shadow-card sm:p-8'>
						<p className='font-bold text-brand-deep'>
							{CATEGORY_NAMES[post.category]}
						</p>
						<h1 className='mt-1 mb-4 text-3xl leading-tight font-black wrap-anywhere sm:text-4xl'>
							{post.title}
						</h1>
						<Byline {...post} />
						<p className='my-6 text-lg leading-relaxed wrap-anywhere whitespace-pre-line'>
							{post.description}
						</p>
						<div className='flex flex-wrap gap-3'>
							<Button
								variant='outline'
								aria-pressed={post.liked}
								unavailable={liking.isLoading}
								onClick={() => like({ id, like: !post.liked })}
							>
								<Icon
									name='heart'
									filled={post.liked}
									className='size-5'
								/>
								Me gusta · {post.likes}
							</Button>
							{isMine(post, user) && (
								<Link
									to={`/foro/${id}/editar`}
									className={buttonStyles('outline')}
								>
									Editar
								</Link>
							)}
							{canDelete(post, user) && (
								<Button
									variant='outline'
									onClick={() => setConfirming(true)}
								>
									Borrar
								</Button>
							)}
						</div>
						<div className='mt-3 empty:hidden'>
							<FormError
								error={isApiError(liking.error) ? liking.error : undefined}
							/>
						</div>
					</article>
					<Comments
						postId={id}
						user={user}
					/>
				</>
			)}
			{confirming && (
				<ConfirmDelete
					title='¿Borrar este tema?'
					text='Se borran también sus comentarios y no se pueden recuperar.'
					busy={removing.isLoading}
					error={removing.error}
					onConfirm={confirmDelete}
					onClose={() => setConfirming(false)}
				/>
			)}
		</div>
	);
}
