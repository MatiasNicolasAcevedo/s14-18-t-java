import { BetPanel } from '@/games/BetPanel';
import { GameLayout } from '@/games/GameLayout';
import { Reels, REELS_MS } from '@/games/Reels';
import { SlotGradients, SlotIcon } from '@/games/SlotIcon';
import { SYMBOL_NAMES } from '@/games/symbols';
import { useGame } from '@/games/useGame';
import { useTable } from '@/games/useTable';
import { usePlaySlotMutation } from '@/services/api';
import type { SlotSymbol } from '@/types/play';
import { formatPercent } from '@/utils/numbers';

/** De mayor a menor premio, como los devuelve la API. */
const SYMBOLS: SlotSymbol[] = ['W', 'CHIP', 'STAR', 'HEART'];

export default function SlotPage() {
	const [send] = usePlaySlotMutation();
	const { phase, round, rejection, play } = useGame(send, REELS_MS);
	const { limits, failure, maxBet, blocked, oddsOf } = useTable('SLOT');
	const odds = oddsOf('LINE');
	const symbols = round?.result.reels ?? ['W', 'W', 'W'];

	return (
		<GameLayout
			title='Slot Care'
			subtitle='Tres rodillos y una línea. Cobran tres iguales, nada más.'
			limits={limits}
			failure={failure}
			phase={phase}
			round={round}
			rejection={rejection}
			outcome={`Salieron ${symbols.map(symbol => SYMBOL_NAMES[symbol]).join(', ')}.`}
			scene={
				<>
					<SlotGradients />
					<Reels
						symbols={symbols}
						round={round?.number ?? 0}
						moving={phase === 'moving'}
					/>
				</>
			}
		>
			<BetPanel
				odds={odds}
				maxBet={maxBet}
				phase={phase}
				blocked={blocked}
				verb='Girar por'
				movingLabel='Girando…'
				onPlay={betAmount => play({ betAmount })}
			/>
			<section className='rounded-3xl bg-white p-4 shadow-card sm:p-6'>
				<h2 className='mb-3 text-lg font-extrabold'>Qué paga</h2>
				<table className='w-full text-left'>
					<thead className='text-sm text-ink-soft'>
						<tr>
							<th className='pb-1 font-semibold'>Tres iguales</th>
							<th className='pb-1 text-right font-semibold'>Paga</th>
							<th className='pb-1 text-right font-semibold'>Probabilidad</th>
						</tr>
					</thead>
					<tbody>
						{odds?.prizes.map(({ multiplier, chance }, index) => (
							<tr
								key={multiplier}
								className='border-t'
							>
								<th className='flex items-center gap-3 py-2 font-bold capitalize'>
									<SlotIcon symbol={SYMBOLS[index]} />
									{SYMBOL_NAMES[SYMBOLS[index]]}
								</th>
								<td className='text-right text-lg font-extrabold'>
									×{multiplier}
								</td>
								<td className='text-right tabular-nums'>
									{formatPercent(chance)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
				<p className='mt-4 text-ink-soft'>
					Muchas máquinas reales festejan premios más chicos que la apuesta. Acá
					eso cuenta como lo que es: perder.
				</p>
			</section>
		</GameLayout>
	);
}
