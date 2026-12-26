export const DICE_MS = 1600;

/** Giro que deja cada valor al frente. */
const FACING: Record<number, [x: number, y: number]> = {
	1: [0, 0],
	2: [-90, 0],
	3: [0, -90],
	4: [0, 90],
	5: [90, 0],
	6: [0, 180],
};

const PLACE: Record<number, string> = {
	1: 'translateZ(3rem)',
	2: 'rotateX(90deg) translateZ(3rem)',
	3: 'rotateY(90deg) translateZ(3rem)',
	4: 'rotateY(-90deg) translateZ(3rem)',
	5: 'rotateX(-90deg) translateZ(3rem)',
	6: 'rotateY(180deg) translateZ(3rem)',
};

/** Puntos de cada cara, en una grilla de 3 × 3 (0 a 8). */
const PIPS: Record<number, number[]> = {
	1: [4],
	2: [0, 8],
	3: [0, 4, 8],
	4: [0, 2, 6, 8],
	5: [0, 2, 4, 6, 8],
	6: [0, 2, 3, 5, 6, 8],
};

function Die({
	value,
	round,
	late,
}: {
	value: number;
	round: number;
	late: boolean;
}) {
	const [x, y] = FACING[value];
	return (
		<div className='size-24 max-[23rem]:scale-85 perspective-[40rem]'>
			<div
				className='size-full transform-3d'
				style={{ transform: 'rotateX(-18deg) rotateY(22deg)' }}
			>
				<div
					className='relative size-full transform-3d motion-reduce:transition-none!'
					style={{
						transform: `rotateX(${x + round * 720}deg) rotateY(${y + round * 360}deg)`,
						transition: `transform ${late ? DICE_MS : DICE_MS - 300}ms cubic-bezier(0.2, 0.8, 0.3, 1)`,
					}}
				>
					{Object.entries(PIPS).map(([face, pips]) => (
						<div
							key={face}
							className='absolute inset-0 grid grid-cols-3 grid-rows-3 place-items-center rounded-2xl border border-white/30 bg-linear-to-br from-brand to-[#d9743a] p-3 backface-hidden'
							style={{ transform: PLACE[Number(face)] }}
						>
							{Array.from({ length: 9 }, (_, cell) => (
								<span
									key={cell}
									className={
										pips.includes(cell)
											? 'size-4.5 rounded-full bg-white shadow-[inset_-1px_-2px_3px_rgb(0_0_0/0.25)]'
											: ''
									}
								/>
							))}
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

interface Props {
	values: [number, number];
	round: number;
	/** Mientras ruedan, no se cuenta qué salió. */
	moving: boolean;
}

export const DicePair = ({ values, round, moving }: Props) => (
	<div
		role='img'
		aria-label={
			moving ? 'Dados en el aire' : `Dados: ${values[0]} y ${values[1]}`
		}
		className='flex min-h-64 items-center justify-center gap-6 sm:gap-10 rounded-2xl bg-linear-to-br from-brand-soft to-[#ffe3cf]'
	>
		{values.map((value, index) => (
			<Die
				key={index}
				value={value}
				round={round}
				late={index === 1}
			/>
		))}
	</div>
);
