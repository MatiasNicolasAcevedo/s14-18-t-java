import { Button } from '@/components/Button/Button';

interface Props {
	/** Desde 0, como en la API. */
	page: number;
	totalPages: number;
	onChange: (page: number) => void;
}

export function Pager({ page, totalPages, onChange }: Props) {
	if (totalPages <= 1) return null;
	return (
		<nav
			aria-label='Páginas'
			className='mt-4 flex items-center justify-between gap-3'
		>
			<Button
				variant='outline'
				className='max-sm:px-4'
				unavailable={page === 0}
				onClick={() => onChange(page - 1)}
			>
				Anterior
			</Button>
			<span className='whitespace-nowrap tabular-nums'>
				{page + 1} de {totalPages}
			</span>
			<Button
				variant='outline'
				className='max-sm:px-4'
				unavailable={page + 1 >= totalPages}
				onClick={() => onChange(page + 1)}
			>
				Siguiente
			</Button>
		</nav>
	);
}
