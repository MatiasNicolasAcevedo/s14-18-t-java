import { colorOf, type PocketColor, WHEEL } from './roulette';

export const WHEEL_MS = 4000;

const STEP = 360 / WHEEL.length;
const TURNS = 5 * 360;
const FILL: Record<PocketColor, string> = {
	zero: '#fc9a53',
	violet: '#6b2680',
	white: '#fff',
};

const point = (radius: number, degrees: number) => {
	const angle = ((degrees - 90) * Math.PI) / 180;
	return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;
};

/** Casillero entre dos radios, centrado arriba. */
const POCKET = `M${point(172, -STEP / 2)}A172 172 0 0 1 ${point(172, STEP / 2)}L${point(112, STEP / 2)}A112 112 0 0 0 ${point(112, -STEP / 2)}Z`;

interface Props {
	/** Número que queda arriba. */
	landed: number;
	round: number;
	/** Mientras gira, no se cuenta dónde va a parar. */
	moving: boolean;
}

/** Rueda europea. La bola queda arriba y la rueda gira hasta llevar ahí el número que salió. */
export function Wheel({ landed, round, moving }: Props) {
	const rotation = round * TURNS - WHEEL.indexOf(landed) * STEP;
	const spin = {
		transition: `transform ${WHEEL_MS}ms cubic-bezier(0.12, 0.7, 0.16, 1)`,
	};
	return (
		<svg
			viewBox='-200 -200 400 400'
			role='img'
			aria-label={
				moving
					? 'Rueda girando'
					: round
						? `Rueda detenida en el ${landed}`
						: 'Rueda de ruleta europea'
			}
			className='mx-auto w-full max-w-88'
		>
			<defs>
				<linearGradient
					id='rim'
					x1='0'
					y1='0'
					x2='1'
					y2='1'
				>
					<stop
						offset='0'
						stopColor='#ffd9a8'
					/>
					<stop
						offset='0.45'
						stopColor='#c9763a'
					/>
					<stop
						offset='0.7'
						stopColor='#8a4316'
					/>
					<stop
						offset='1'
						stopColor='#f0a869'
					/>
				</linearGradient>
				<radialGradient
					id='bowl'
					cx='0.35'
					cy='0.3'
				>
					<stop
						offset='0'
						stopColor='#e59be0'
					/>
					<stop
						offset='0.5'
						stopColor='#8d3da5'
					/>
					<stop
						offset='1'
						stopColor='#3d1249'
					/>
				</radialGradient>
				<radialGradient
					id='ball'
					cx='0.35'
					cy='0.3'
				>
					<stop
						offset='0'
						stopColor='#fff'
					/>
					<stop
						offset='1'
						stopColor='#b9b3c4'
					/>
				</radialGradient>
			</defs>
			<circle
				r='198'
				fill='url(#rim)'
			/>
			<circle
				r='180'
				fill='#3d1249'
			/>
			<g
				style={{ ...spin, transform: `rotate(${rotation}deg)` }}
				className='motion-reduce:transition-none!'
			>
				{WHEEL.map((number, index) => {
					const color = colorOf(number);
					return (
						<g
							key={number}
							transform={`rotate(${index * STEP})`}
						>
							<path
								d={POCKET}
								fill={FILL[color]}
								stroke='#d99a5f'
								strokeWidth='1.5'
							/>
							<text
								y='-151'
								textAnchor='middle'
								fontSize='17'
								fontWeight='800'
								fill={color === 'violet' ? '#fff' : '#26122f'}
							>
								{number}
							</text>
						</g>
					);
				})}
				<circle
					r='112'
					fill='url(#rim)'
				/>
				<circle
					r='104'
					fill='url(#bowl)'
				/>
				{[0, 90, 180, 270].map(angle => (
					<g
						key={angle}
						transform={`rotate(${angle})`}
					>
						<rect
							x='-5'
							y='-66'
							width='10'
							height='60'
							rx='5'
							fill='url(#rim)'
						/>
						<circle
							cy='-66'
							r='11'
							fill='url(#rim)'
						/>
					</g>
				))}
				<circle
					r='26'
					fill='url(#rim)'
				/>
				<circle
					cx='-6'
					cy='-7'
					r='8'
					fill='#fff'
					opacity='0.55'
				/>
			</g>
			<g
				style={{ ...spin, transform: `rotate(${-round * TURNS}deg)` }}
				className='motion-reduce:transition-none!'
			>
				<circle
					cy='-125'
					r='9'
					fill='url(#ball)'
					stroke='#26122f'
					strokeOpacity='0.35'
				/>
			</g>
		</svg>
	);
}
