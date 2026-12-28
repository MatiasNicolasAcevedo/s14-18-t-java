import { Avatar } from '@/components/Avatar/Avatar';
import type { Author } from '@/types/forum';
import { formatDateTime } from '@/utils/dates';

interface Props {
	author: Author;
	createdAt: string;
	edited: boolean;
}

/** Quién lo escribió y cuándo. */
export const Byline = ({ author, createdAt, edited }: Props) => (
	<div className='flex items-center gap-3'>
		<span className='size-10 shrink-0'>
			<Avatar name={author.name} />
		</span>
		<p className='min-w-0 leading-snug'>
			<b className='block wrap-anywhere'>{author.name}</b>
			<span className='text-sm text-ink-soft'>
				<time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
				{edited && ' · editado'}
			</span>
		</p>
	</div>
);
