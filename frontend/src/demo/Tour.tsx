import { useEffect, useRef } from 'react';
import { Button } from '@/components/Button/Button';
import { STOPS } from './stops';

interface Props {
	/** Desde 0. */
	stop: number;
	onMove: (stop: number) => void;
	onClose: () => void;
}

/** Tarjeta que acompaña la pantalla sin taparla: no es una ventana, la app se sigue usando. */
export function Tour({ stop, onMove, onClose }: Props) {
	const title = useRef<HTMLHeadingElement>(null);
	const { title: name, text } = STOPS[stop];
	const isLast = stop === STOPS.length - 1;

	// Quien usa teclado o lector de pantalla sigue el recorrido sin buscarlo
	useEffect(() => title.current?.focus({ preventScroll: true }), [stop]);

	return (
		<section
			aria-label='Recorrido'
			className='fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 rounded-3xl border-2 border-brand bg-white p-4 shadow-card sm:left-auto sm:w-96 sm:p-5 md:right-6 md:bottom-6'
		>
			<div className='flex items-start justify-between gap-3'>
				<h2
					ref={title}
					tabIndex={-1}
					className='text-xl font-black'
				>
					{name}
				</h2>
				<button
					type='button'
					onClick={onClose}
					className='-my-2 min-h-11 shrink-0 font-bold text-brand-deep underline'
				>
					Cerrar
				</button>
			</div>
			<p className='mt-1'>{text}</p>
			<div className='mt-3 flex items-center justify-between gap-3'>
				<p className='text-ink-soft tabular-nums'>
					{stop + 1} de {STOPS.length}
				</p>
				<div className='flex gap-2'>
					{stop > 0 && (
						<Button
							variant='outline'
							className='px-4!'
							onClick={() => onMove(stop - 1)}
						>
							Atrás
						</Button>
					)}
					<Button
						variant='solid'
						className='px-5!'
						onClick={() => (isLast ? onClose() : onMove(stop + 1))}
					>
						{isLast ? 'Terminar' : 'Seguir'}
					</Button>
				</div>
			</div>
		</section>
	);
}
