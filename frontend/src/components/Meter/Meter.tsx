import { useId } from 'react';
import { formatNumber } from '@/utils/numbers';

interface Props {
	label: string;
	value: number;
	max: number;
	unit: string;
}

const NEAR = 0.8;

/** Cuánto se usó de un límite. Cambia de color al acercarse. */
export function Meter({ label, value, max, unit }: Props) {
	const id = useId();
	const used = Math.min(Math.max(value, 0), max);
	const near = used >= max * NEAR;
	return (
		<div>
			<p
				id={id}
				className='flex flex-wrap items-baseline justify-between gap-x-3'
			>
				<span className='font-semibold'>{label}</span>
				<span className='tabular-nums'>
					<b className={near ? 'text-ember-deep' : 'text-brand-deep'}>
						{formatNumber(used)}
					</b>{' '}
					de {formatNumber(max)} {unit}
				</span>
			</p>
			<div
				role='meter'
				aria-labelledby={id}
				aria-valuemin={0}
				aria-valuemax={max}
				aria-valuenow={used}
				className='mt-1.5 h-2.5 overflow-hidden rounded-full bg-line'
			>
				<div
					className={`h-full rounded-full ${near ? 'bg-ember' : 'bg-brand'}`}
					style={{ width: `${(used / max) * 100}%` }}
				/>
			</div>
		</div>
	);
}
