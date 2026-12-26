import { useState } from 'react';
import { Button } from '@/components/Button/Button';
import { Choice } from '@/components/Choice/Choice';
import type { Odds } from '@/types/play';
import { formatNumber, formatPercent } from '@/utils/numbers';
import type { Phase } from './useGame';

const AMOUNTS = [1, 5, 10, 25, 50, 100];

const creditsLabel = (amount: number) =>
	`${formatNumber(amount)} ${amount === 1 ? 'crédito' : 'créditos'}`;

interface Props {
	/** Si ya hay una apuesta elegida. */
	picked?: boolean;
	/** Las cuentas de la apuesta elegida; sin ellas no se puede jugar. */
	odds?: Odds;
	maxBet: number;
	phase: Phase;
	blocked: boolean;
	verb: string;
	movingLabel: string;
	onPlay: (amount: number) => void;
}

export function BetPanel({
	picked = true,
	odds,
	maxBet,
	phase,
	blocked,
	verb,
	movingLabel,
	onPlay,
}: Props) {
	const [chosen, setChosen] = useState(10);
	const amounts = AMOUNTS.filter(amount => amount < maxBet).concat(maxBet);
	const amount = Math.min(chosen, maxBet);
	const busy = phase === 'sending' || phase === 'moving';

	return (
		<section
			aria-label='Tu apuesta'
			className='rounded-3xl bg-white p-4 shadow-card sm:p-6'
		>
			<fieldset disabled={busy}>
				<legend className='mb-2 text-lg font-extrabold'>
					Cuántos créditos
				</legend>
				<div className='grid grid-cols-[repeat(auto-fit,minmax(3rem,1fr))] gap-2'>
					{amounts.map(value => (
						<Choice
							key={value}
							name='amount'
							checked={value === amount}
							onChange={() => setChosen(value)}
							label={creditsLabel(value)}
						>
							{value}
						</Choice>
					))}
				</div>
			</fieldset>
			{odds ? (
				<dl className='my-5 grid grid-cols-3 gap-3 text-sm leading-snug'>
					<div>
						<dt>Probabilidad de ganar</dt>
						<dd className='text-2xl font-black text-brand-deep'>
							{formatPercent(odds.winChance)}
						</dd>
					</div>
					<div>
						<dt>
							{odds.prizes.length > 1
								? 'Premio más alto'
								: 'Si acertás, cobrás'}
						</dt>
						<dd className='text-2xl font-black text-brand-deep'>
							{formatNumber(amount * odds.prizes[0].multiplier)}
						</dd>
					</div>
					<div>
						<dt>Se pierde cada 100, en promedio</dt>
						<dd className='text-2xl font-black text-ember-deep'>
							{odds.lossPer100.toLocaleString('es-AR')}
						</dd>
					</div>
				</dl>
			) : (
				<p className='my-5 text-ink-soft'>
					{picked
						? 'Todavía no tenemos sus cuentas, y sin ellas no se juega.'
						: 'Elegí una apuesta y te mostramos sus cuentas.'}
				</p>
			)}
			<Button
				className='w-full text-lg'
				disabled={!odds || blocked}
				busy={busy && movingLabel}
				onClick={() => onPlay(amount)}
				// Dejar apretado Enter no encadena jugadas
				onKeyDown={event => event.repeat && event.preventDefault()}
			>
				{verb} {creditsLabel(amount)}
			</Button>
		</section>
	);
}
