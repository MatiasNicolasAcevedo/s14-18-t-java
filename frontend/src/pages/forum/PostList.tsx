import { Link } from 'react-router';
import { Icon } from '@/components/Icon/Icon';
import type { Post } from '@/types/forum';
import { Byline } from './Byline';
import { CATEGORY_NAMES } from './categories';

const count = (amount: number, one: string, many: string) =>
	`${amount} ${amount === 1 ? one : many}`;

export const PostList = ({ posts }: { posts: Post[] }) => (
	<ul className='grid gap-4 lg:grid-cols-2'>
		{posts.map(post => (
			<li
				key={post.id}
				className='relative flex flex-col rounded-3xl bg-white p-5 shadow-card has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-brand-deep sm:p-6'
			>
				<p className='mb-1 text-sm font-bold text-brand-deep'>
					{CATEGORY_NAMES[post.category]}
				</p>
				<h3 className='text-xl leading-snug font-extrabold wrap-anywhere'>
					<Link
						to={`/foro/${post.id}`}
						className='outline-none after:absolute after:inset-0 after:rounded-3xl'
					>
						{post.title}
					</Link>
				</h3>
				<p className='mt-2 mb-4 line-clamp-3 wrap-anywhere'>
					{post.description}
				</p>
				<div className='mt-auto flex flex-wrap items-center justify-between gap-3'>
					<Byline {...post} />
					<p className='flex gap-4 font-bold text-ink-soft tabular-nums'>
						<span className='flex items-center gap-1'>
							<Icon
								name='heart'
								filled={post.liked}
								className='size-5'
							/>
							<span aria-hidden='true'>{post.likes}</span>
							<span className='sr-only'>
								{count(post.likes, 'me gusta', 'me gusta')}
							</span>
						</span>
						<span className='flex items-center gap-1'>
							<Icon
								name='forum'
								className='size-5'
							/>
							<span aria-hidden='true'>{post.comments}</span>
							<span className='sr-only'>
								{count(post.comments, 'comentario', 'comentarios')}
							</span>
						</span>
					</p>
				</div>
			</li>
		))}
	</ul>
);
