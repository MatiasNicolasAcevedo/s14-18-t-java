import { useState } from 'react';
import { Choice } from '@/components/Choice/Choice';
import { BetPanel } from '@/games/BetPanel';
import { GameLayout } from '@/games/GameLayout';
import {
	COLOR_NAMES,
	colorOf,
	GROUP_BETS,
	type PocketColor,
} from '@/games/roulette';
import { useGame } from '@/games/useGame';
import { useTable } from '@/games/useTable';
import { Wheel, WHEEL_MS } from '@/games/Wheel';
import { usePlayRouletteMutation } from '@/services/api';
import type { RouletteBet } from '@/types/play';

const NUMBER_STYLES: Record<PocketColor, string> = {
	zero: 'border-ember bg-ember',
	violet: 'border-brand-deep bg-brand-deep text-white',
	white: 'border-ink-soft/40 bg-white',
};

type Selection = Omit<RouletteBet, 'betAmount'>;

export default function RoulettePage() {
	const [send] = usePlayRouletteMutation();
	const { phase, round, rejection, play } = useGame(send, WHEEL_MS);
	const { limits, failure, maxBet, blocked, oddsOf } = useTable('ROULETTE');
	const [bet, setBet] = useState<Selection>();
	const landed = round?.result.winningNumber ?? 0;
	const busy = phase === 'sending' || phase === 'moving';

	const numberChoice = (number: number, className = '') => (
		<Choice
			key={number}
			name='bet'
			checked={bet?.betNumber === number}
			onChange={() => setBet({ betTypeRoulette: 'NUMBER', betNumber: number })}
			label={`Número ${number}`}
			className={`${NUMBER_STYLES[colorOf(number)]} ${className}`}
		>
			{number}
		</Choice>
	);

	return (
		<GameLayout
			title='Spin Wise'
			subtitle='Ruleta europea: 37 números y un solo cero.'
			limits={limits}
			failure={failure}
			phase={phase}
			round={round}
			rejection={rejection}
			outcome={`Salió el ${landed}, ${COLOR_NAMES[colorOf(landed)]}.`}
			scene={
				<Wheel
					landed={landed}
					round={round?.number ?? 0}
					moving={phase === 'moving'}
				/>
			}
		>
			<fieldset
				disabled={busy}
				className='min-w-0 rounded-3xl bg-white p-4 shadow-card sm:p-6'
			>
				<legend className='sr-only'>A qué apostás</legend>
				<h2 className='mb-2 text-lg font-extrabold'>A un grupo</h2>
				<div className='grid grid-cols-3 gap-2 text-sm sm:grid-cols-6 sm:text-base'>
					{GROUP_BETS.map(({ type, label, detail }) => (
						<Choice
							key={type}
							name='bet'
							checked={bet?.betTypeRoulette === type}
							onChange={() => setBet({ betTypeRoulette: type })}
							className={
								type === 'COLOR' ? NUMBER_STYLES.violet : NUMBER_STYLES.white
							}
						>
							{label}
							{detail && (
								<span className='text-xs font-semibold text-ink-soft'>
									{detail}
								</span>
							)}
						</Choice>
					))}
				</div>
				<h2 className='mt-5 mb-2 text-lg font-extrabold'>A un número</h2>
				<div className='grid grid-cols-6 gap-1.5 sm:grid-cols-12'>
					{numberChoice(0, 'col-span-full')}
					{Array.from({ length: 36 }, (_, index) => numberChoice(index + 1))}
				</div>
			</fieldset>
			<BetPanel
				picked={Boolean(bet)}
				odds={bet && oddsOf(bet.betTypeRoulette)}
				maxBet={maxBet}
				phase={phase}
				blocked={blocked}
				verb='Apostar'
				movingLabel='Girando…'
				onPlay={betAmount => bet && play({ ...bet, betAmount })}
			/>
		</GameLayout>
	);
}
