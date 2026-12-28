import { useRef, useState } from 'react';
import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/Field/FormError';
import { Slider } from '@/components/Slider/Slider';
import { useChangeLimitsMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import type { Limit, LimitName } from '@/types/play';
import { formatMoment } from '@/utils/dates';
import { formatNumber } from '@/utils/numbers';

interface Props {
	name: LimitName;
	title: string;
	text: string;
	unit: string;
	min: number;
	max: number;
	step: number;
	limit: Limit;
}

export function LimitForm({ name, title, text, unit, limit, ...range }: Props) {
	const section = useRef<HTMLElement>(null);
	const [current, setCurrent] = useState(limit.value);
	const [wanted, setWanted] = useState(limit.value);
	// Al regir otro valor, el control vuelve a empezar desde ahí
	if (current !== limit.value) {
		setCurrent(limit.value);
		setWanted(limit.value);
	}
	const [change, { isLoading, error }] = useChangeLimitsMutation();
	const raising = wanted > limit.value;
	const amount = (value: number) => `${formatNumber(value)} ${unit}`;

	const cancel = async () => {
		await change({ [name]: limit.value });
		// El botón desaparece: el foco se queda en este límite
		section.current?.focus();
	};

	return (
		<section
			ref={section}
			tabIndex={-1}
			aria-label={title}
			// Las tarjetas comparten filas: los controles quedan a la misma altura aunque una crezca
			className='rounded-3xl bg-white p-5 shadow-card sm:p-6 md:row-span-2 md:grid md:grid-rows-subgrid md:gap-y-0'
		>
			<div>
				<h2 className='text-xl font-extrabold'>{title}</h2>
				<p className='mb-4 text-ink-soft'>{text}</p>
			</div>
			<div>
				<Slider
					{...range}
					hideLabel
					label={title}
					unit={unit}
					value={wanted}
					onChange={setWanted}
				/>
				<p
					aria-live='polite'
					className='my-3 min-h-12'
				>
					{wanted === limit.value
						? 'Es tu límite actual.'
						: raising
							? 'Subirlo tarda 24 horas: hasta entonces sigue el actual.'
							: 'Bajarlo vale en el momento.'}
				</p>
				<FormError error={isApiError(error) ? error : undefined} />
				<Button
					variant='solid'
					className='w-full'
					unavailable={wanted === limit.value}
					busy={isLoading && 'Guardando…'}
					onClick={() => change({ [name]: wanted })}
				>
					{wanted === limit.value
						? 'Guardar'
						: `${raising ? 'Subir' : 'Bajar'} a ${amount(wanted)}`}
				</Button>
				{limit.next !== null && limit.nextAt && (
					<div className='mt-4 rounded-2xl bg-brand-soft p-3'>
						<p>
							Pasa a <b>{amount(limit.next)}</b> {formatMoment(limit.nextAt)}.
						</p>
						<button
							type='button'
							onClick={cancel}
							className='min-h-11 font-bold text-brand-deep underline'
						>
							Cancelar el cambio
						</button>
					</div>
				)}
			</div>
		</section>
	);
}
