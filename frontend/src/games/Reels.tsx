import type { SlotSymbol } from '@/types/play';
import { canAnimate } from './motion';
import { SlotIcon } from './SlotIcon';
import { SYMBOL_NAMES } from './symbols';

const FIRST_REEL_MS = 1100;
const NEXT_REEL_MS = 450;
export const REELS_MS = FIRST_REEL_MS + 2 * NEXT_REEL_MS;

const FILLER: SlotSymbol[] = [
	'HEART',
	'STAR',
	'CHIP',
	'HEART',
	'W',
	'STAR',
	'HEART',
	'CHIP',
];

/** Símbolos que pasan antes del que salió. No se eligen para que parezca que faltó poco. */
const strip = (final: SlotSymbol, reel: number, round: number) => {
	if (!round || !canAnimate()) return [final];
	const start = (round * 3 + reel * 5) % FILLER.length;
	const passing = [...FILLER.slice(start), ...FILLER.slice(0, start)];
	return [...passing, ...passing, final];
};

interface Props {
	symbols: SlotSymbol[];
	round: number;
	/** Mientras giran, no se cuenta qué salió. */
	moving: boolean;
}

export const Reels = ({ symbols, round, moving }: Props) => (
	<div
		role='img'
		aria-label={
			moving
				? 'Rodillos girando'
				: `Rodillos: ${symbols.map(symbol => SYMBOL_NAMES[symbol]).join(', ')}`
		}
		className='rounded-3xl bg-linear-to-b from-[#ffd3a3] via-[#c9763a] to-[#8a4316] p-3 shadow-card'
	>
		<div className='grid grid-cols-3 gap-2 rounded-2xl bg-[#3d1249] p-2'>
			{symbols.map((symbol, reel) => {
				const cells = strip(symbol, reel, round);
				return (
					<div
						key={reel}
						className='relative aspect-3/4 overflow-hidden rounded-xl bg-white shadow-[inset_0_14px_18px_-8px_rgb(38_18_47/0.45),inset_0_-14px_18px_-8px_rgb(38_18_47/0.45)]'
					>
						<div
							key={round}
							className='absolute inset-0'
							style={
								cells.length > 1
									? ({
											'--stops': cells.length - 1,
											animation: `reel ${FIRST_REEL_MS + reel * NEXT_REEL_MS}ms cubic-bezier(0.2, 0.6, 0.25, 1) both`,
										} as React.CSSProperties)
									: undefined
							}
						>
							{cells.map((cell, index) => (
								<div
									key={index}
									className='flex h-full items-center justify-center p-2'
								>
									<SlotIcon
										symbol={cell}
										className='w-full max-w-24'
									/>
								</div>
							))}
						</div>
					</div>
				);
			})}
		</div>
	</div>
);
