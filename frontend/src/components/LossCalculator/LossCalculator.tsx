import { useId, useState } from 'react';
import { formatNumber, formatPercent } from '@/utils/numbers';
import { type GameId, GAMES, monthlyCost } from '@/utils/odds';

interface SliderProps {
	label: string;
	value: number;
	min: number;
	max: number;
	step: number;
	onChange: (value: number) => void;
}

function Slider({ label, value, onChange, ...range }: SliderProps) {
	const id = useId();
	return (
		<div>
			<div className='flex items-baseline justify-between gap-4'>
				<label
					htmlFor={id}
					className='font-semibold'
				>
					{label}
				</label>
				<output
					htmlFor={id}
					className='text-xl font-extrabold tabular-nums'
				>
					{formatNumber(value)}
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

/** Cuánto cuesta en promedio un ritmo de juego: la cuenta que las salas no muestran. */
export function LossCalculator() {
	const [gameId, setGameId] = useState<GameId>('roulette');
	const [bet, setBet] = useState(10);
	const [plays, setPlays] = useState(100);
	const game = GAMES.find(({ id }) => id === gameId)!;
	const { wagered, back, cost } = monthlyCost(game.returns, bet, plays);

	return (
		<div className='grid gap-8 lg:grid-cols-2 lg:gap-12'>
			<div className='flex flex-col gap-5'>
				<fieldset>
					<legend className='mb-2 font-semibold'>Juego</legend>
					<div className='grid grid-cols-[1fr_1fr_auto] gap-1 sm:grid-cols-3 rounded-2xl bg-brand-soft p-1'>
						{GAMES.map(({ id, name }) => (
							<label
								key={id}
								className='flex min-h-11 items-center justify-center rounded-xl px-2 text-center text-[13px] font-bold text-brand-deep has-checked:bg-brand-deep has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-deep sm:text-base'
							>
								<input
									type='radio'
									name='game'
									checked={id === gameId}
									onChange={() => setGameId(id)}
									className='sr-only'
								/>
								{name}
							</label>
						))}
					</div>
				</fieldset>
				<Slider
					label='Créditos por apuesta'
					value={bet}
					min={5}
					max={100}
					step={5}
					onChange={setBet}
				/>
				<Slider
					label='Apuestas por semana'
					value={plays}
					min={10}
					max={500}
					step={10}
					onChange={setPlays}
				/>
			</div>
			<div className='flex flex-col justify-center gap-4'>
				<p
					aria-live='polite'
					className='text-lg'
				>
					Jugar así un mes cuesta en promedio
					<strong className='block text-5xl leading-tight font-black text-ember-deep tabular-nums sm:text-6xl'>
						{formatNumber(cost)} créditos
					</strong>
				</p>
				<div>
					<div
						aria-hidden='true'
						className='flex h-5 gap-0.5 overflow-hidden rounded-full'
					>
						<span
							className='bg-brand'
							style={{ width: `${game.returns * 100}%` }}
						/>
						<span className='flex-1 bg-ember' />
					</div>
					<div className='mt-2 flex justify-between gap-4 text-sm'>
						<span>
							<b className='text-brand-deep'>Vuelve</b> {formatNumber(back)} de{' '}
							{formatNumber(wagered)}
						</span>
						<span className='text-right'>
							<b className='text-ember-deep'>Se pierde</b>{' '}
							{formatPercent(1 - game.returns)}
						</span>
					</div>
				</div>
				<p className='text-ink-soft'>
					{game.name}, {game.bet}. Es un promedio: en una noche se puede ganar o
					perder mucho más. Cuanto más se juega, más se acerca a esta cuenta.
				</p>
			</div>
		</div>
	);
}
