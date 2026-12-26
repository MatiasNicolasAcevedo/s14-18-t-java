import { useState } from 'react';
import { Choice } from '@/components/Choice/Choice';
import { BetPanel } from '@/games/BetPanel';
import { DICE_MS, DicePair } from '@/games/DicePair';
import { GameLayout } from '@/games/GameLayout';
import { useGame } from '@/games/useGame';
import { useTable } from '@/games/useTable';
import { usePlayDiceMutation } from '@/services/api';

const TOTALS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const FACES = [1, 2, 3, 4, 5, 6];

export default function DicePage() {
	const [send] = usePlayDiceMutation();
	const { phase, round, rejection, play } = useGame(send, DICE_MS);
	const { limits, failure, maxBet, blocked, oddsOf } = useTable('DICE');
	const [mode, setMode] = useState<'TOTAL' | 'INDIVIDUAL'>('TOTAL');
	const [total, setTotal] = useState(7);
	const [pair, setPair] = useState<[number, number]>([1, 1]);
	const result = round?.result;
	const busy = phase === 'sending' || phase === 'moving';

	return (
		<GameLayout
			title='Dice Aware'
			subtitle='Dos dados. Cuanto más fácil es una suma, menos paga.'
			limits={limits}
			failure={failure}
			phase={phase}
			round={round}
			rejection={rejection}
			outcome={
				result &&
				`Salieron ${result.dice1} y ${result.dice2}: suman ${result.totalDice}.`
			}
			scene={
				<DicePair
					values={result ? [result.dice1, result.dice2] : [6, 5]}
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
				<div className='mb-5 grid grid-cols-2 gap-2'>
					<Choice
						name='mode'
						checked={mode === 'TOTAL'}
						onChange={() => setMode('TOTAL')}
					>
						La suma
					</Choice>
					<Choice
						name='mode'
						checked={mode === 'INDIVIDUAL'}
						onChange={() => setMode('INDIVIDUAL')}
					>
						Cada dado
					</Choice>
				</div>
				{mode === 'TOTAL' ? (
					<div className='grid grid-cols-4 gap-2 sm:grid-cols-6'>
						{TOTALS.map(value => {
							const prize = oddsOf(`TOTAL:${value}`)?.prizes[0].multiplier;
							return (
								<Choice
									key={value}
									name='total'
									checked={value === total}
									onChange={() => setTotal(value)}
									label={`Suma ${value}${prize ? `, paga ${prize} veces` : ''}`}
								>
									<span className='text-2xl font-black'>{value}</span>
									{prize && (
										<span className='text-sm font-semibold text-ink-soft'>
											×{prize}
										</span>
									)}
								</Choice>
							);
						})}
					</div>
				) : (
					['Primer dado', 'Segundo dado'].map((name, die) => (
						<fieldset
							key={name}
							className='mb-4 last:mb-0'
						>
							<legend className='mb-2 font-extrabold'>{name}</legend>
							<div className='grid grid-cols-6 gap-1.5 sm:gap-2'>
								{FACES.map(face => (
									<Choice
										key={face}
										name={`die-${die}`}
										checked={pair[die] === face}
										onChange={() =>
											setPair(([first, second]) =>
												die === 0 ? [face, second] : [first, face],
											)
										}
										label={`${name}: ${face}`}
									>
										{face}
									</Choice>
								))}
							</div>
						</fieldset>
					))
				)}
			</fieldset>
			<BetPanel
				odds={oddsOf(mode === 'TOTAL' ? `TOTAL:${total}` : 'PAIR')}
				maxBet={maxBet}
				phase={phase}
				blocked={blocked}
				verb='Tirar por'
				movingLabel='Tirando…'
				onPlay={betAmount =>
					play(
						mode === 'TOTAL'
							? { betAmount, betType: mode, betDice1: total }
							: {
									betAmount,
									betType: mode,
									betDice1: pair[0],
									betDice2: pair[1],
								},
					)
				}
			/>
		</GameLayout>
	);
}
