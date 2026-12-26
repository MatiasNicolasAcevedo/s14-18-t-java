import { useId } from 'react';
import { formatNumber } from '@/utils/numbers';

interface Props {
	label: string;
	/** Qué se cuenta, después del número. */
	unit?: string;
	hideLabel?: boolean;
	value: number;
	min: number;
	max: number;
	step: number;
	onChange: (value: number) => void;
}

/** Control deslizante con su valor a la vista. */
export function Slider({
	label,
	unit,
	hideLabel,
	value,
	onChange,
	...range
}: Props) {
	const id = useId();
	return (
		<div>
			<div className='flex items-baseline justify-between gap-4'>
				<label
					htmlFor={id}
					className={hideLabel ? 'sr-only' : 'font-semibold'}
				>
					{label}
				</label>
				<output
					htmlFor={id}
					className='text-2xl font-black tabular-nums'
				>
					{formatNumber(value)} {unit}
				</output>
			</div>
			<input
				{...range}
				id={id}
				type='range'
				value={value}
				onChange={event => onChange(Number(event.target.value))}
				className='h-11 w-full'
			/>
		</div>
	);
}
