import { useState } from 'react';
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
	const [wanted, setWanted] = useState(limit.value);
	const [change, { isLoading, error }] = useChangeLimitsMutation();
	const raising = wanted > limit.value;
	const amount = (value: number) => `${formatNumber(value)} ${unit}`;

	return (
		<section
			aria-label={title}
			className='flex flex-col rounded-3xl bg-white p-5 shadow-card sm:p-6'
		>
			<h2 className='text-xl font-extrabold'>{title}</h2>
			<p className='mb-4 text-ink-soft'>{text}</p>
			<div className='mt-auto'>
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
					disabled={wanted === limit.value}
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
							disabled={isLoading}
							onClick={() => change({ [name]: limit.value })}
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
