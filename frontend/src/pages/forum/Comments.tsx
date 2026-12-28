import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ConfirmDelete } from '@/components/Dialog/ConfirmDelete';
import { QueryError } from '@/components/Notice/QueryError';
import {
	useAddCommentMutation,
	useDeleteCommentMutation,
	useEditCommentMutation,
	useGetCommentsQuery,
} from '@/services/api';
import type { Comment } from '@/types/forum';
import type { User } from '@/types/user';
import { Byline } from './Byline';
import { CommentForm } from './CommentForm';
import { canDelete, isMine } from './permissions';

const ACTION = 'min-h-11 font-bold text-brand-deep underline';

function CommentItem({
	comment,
	user,
	onDeleted,
}: {
	comment: Comment;
	user: User;
	onDeleted: () => void;
}) {
	const [mode, setMode] = useState<'read' | 'edit' | 'delete'>('read');
	const item = useRef<HTMLLIElement>(null);
	const [edit] = useEditCommentMutation();
	const [remove, { isLoading, error }] = useDeleteCommentMutation();

	const closeEditor = () => {
		// El formulario se va: el foco se queda en el comentario
		item.current?.focus();
		setMode('read');
	};

	return (
		<li
			ref={item}
			tabIndex={-1}
			className='border-t py-5'
		>
			<Byline {...comment} />
			{mode === 'edit' ? (
				<div className='mt-3'>
					<CommentForm
						label='Editar comentario'
						submit='Guardar cambios'
						initial={comment.comment}
						onCancel={closeEditor}
						onSave={async text => {
							const result = await edit({ id: comment.id, comment: text });
							if (!result.error) closeEditor();
							return result;
						}}
					/>
				</div>
			) : (
				<>
					<p className='mt-2 text-lg wrap-anywhere whitespace-pre-line'>
						{comment.comment}
					</p>
					<div className='flex gap-5'>
						{isMine(comment, user) && (
							<button
								type='button'
								className={ACTION}
								onClick={() => setMode('edit')}
							>
								Editar
							</button>
						)}
						{canDelete(comment, user) && (
							<button
								type='button'
								className={ACTION}
								onClick={() => setMode('delete')}
							>
								Borrar
							</button>
						)}
					</div>
				</>
			)}
			{mode === 'delete' && (
				<ConfirmDelete
					title='¿Borrar este comentario?'
					text='No se puede recuperar.'
					busy={isLoading}
					error={error}
					onClose={() => setMode('read')}
					onConfirm={async () => {
						const { error } = await remove(comment.id);
						if (error) return;
						// Con la ventana abierta, el navegador no deja llevar el foco afuera
						flushSync(() => setMode('read'));
						onDeleted();
					}}
				/>
			)}
		</li>
	);
}

export function Comments({ postId, user }: { postId: number; user: User }) {
	const { data: comments, error, refetch } = useGetCommentsQuery(postId);
	const [add] = useAddCommentMutation();
	const title = useRef<HTMLHeadingElement>(null);

	return (
		<section className='mt-5 rounded-3xl bg-white p-5 shadow-card sm:p-8'>
			<h2
				ref={title}
				tabIndex={-1}
				className='mb-4 text-2xl font-black'
			>
				Comentarios{comments ? ` (${comments.length})` : ''}
			</h2>
			{error && (
				<QueryError
					error={error}
					onRetry={refetch}
				/>
			)}
			<ul>
				{comments?.map(comment => (
					<CommentItem
						key={comment.id}
						comment={comment}
						user={user}
						onDeleted={() => title.current?.focus()}
					/>
				))}
			</ul>
			<div className='border-t pt-5'>
				<CommentForm
					label='Tu comentario'
					submit='Comentar'
					onSave={comment => add({ postId, comment })}
				/>
			</div>
		</section>
	);
}
