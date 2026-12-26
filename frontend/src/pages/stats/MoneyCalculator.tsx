import { useState } from 'react';
import { Field } from '@/components/Field/Field';
import type { Stats } from '@/types/play';
import { formatMoney } from '@/utils/numbers';

const MAX_VALUE = 1_000_000;
const DAYS_PER_MONTH = 365 / 12;

/** El ritmo de juego propio, traducido a dinero con el valor que elija la persona. No se guarda. */
export function MoneyCalculator({
	total,
	days,
}: Pick<Stats, 'total' | 'days'>) {
	const [value, setValue] = useState('100');
	const perCredit = Math.min(MAX_VALUE, Math.max(0, Number(value) || 0));
	const monthly = (credits: number) =>
		(credits / days.length) * DAYS_PER_MONTH * perCredit;

	return (
		<section className='rounded-3xl bg-white p-5 shadow-card sm:p-6'>
			<h2 className='text-2xl font-black'>¿Y si fuera dinero?</h2>
			<p className='mt-1 mb-4'>
				Poné cuánto valdría un crédito y mirá qué costaría jugar así todos los
				meses.
			</p>
			<Field
				label='Pesos por crédito'
				name='perCredit'
				type='number'
				min={0}
				max={MAX_VALUE}
				inputMode='decimal'
				value={value}
				onChange={event => setValue(event.target.value)}
			/>
			<dl
				aria-live='polite'
				className='mt-5 grid gap-4 sm:grid-cols-2'
			>
				<div>
					<dt>Apostarías por mes</dt>
					<dd className='text-3xl font-black'>
						{formatMoney(monthly(total.wagered))}
					</dd>
				</div>
				<div>
					<dt>Perderías en promedio</dt>
					<dd className='text-3xl font-black text-ember-deep'>
						{formatMoney(monthly(-total.expectedNet))}
					</dd>
				</div>
			</dl>
			<p className='mt-4 text-sm text-ink-soft'>
				Sale de tus jugadas de estos {days.length} días. El valor no se guarda.
			</p>
		</section>
	);
}
