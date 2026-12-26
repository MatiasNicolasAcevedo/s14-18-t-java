import type { SlotSymbol } from '@/types/play';

const DRAWINGS = {
	W: (
		<>
			<path
				d='M18 30 34 76 50 46 66 76 82 30'
				fill='none'
				stroke='url(#slot-w)'
				strokeWidth='25'
				strokeLinejoin='round'
				strokeLinecap='round'
			/>
			<path
				d='M15 27 18 35M79 35 82 27'
				stroke='#fff'
				strokeOpacity='0.7'
				strokeWidth='5'
				strokeLinecap='round'
			/>
			<path
				d='M68 52v14M61 59h14'
				stroke='#fff'
				strokeWidth='6'
				strokeLinecap='round'
			/>
			<circle
				cx='32'
				cy='53'
				r='3.6'
				fill='#e0322f'
			/>
			<circle
				cx='26'
				cy='59'
				r='3.6'
				fill='#2558d9'
			/>
			<circle
				cx='38'
				cy='59'
				r='3.6'
				fill='#24b04b'
			/>
			<circle
				cx='32'
				cy='65'
				r='3.6'
				fill='#f0d53c'
			/>
		</>
	),
	CHIP: (
		<>
			<circle
				cx='50'
				cy='50'
				r='40'
				fill='#6b2680'
			/>
			<circle
				cx='50'
				cy='50'
				r='34'
				fill='none'
				stroke='#fff'
				strokeWidth='12'
				strokeDasharray='13.35 13.35'
			/>
			<circle
				cx='50'
				cy='50'
				r='26'
				fill='url(#slot-w)'
				stroke='#4a1859'
				strokeWidth='3'
			/>
			<path
				d='M36 42a17 17 0 0 1 14-9'
				fill='none'
				stroke='#fff'
				strokeOpacity='0.6'
				strokeWidth='4'
				strokeLinecap='round'
			/>
		</>
	),
	STAR: (
		<>
			<path
				d='M50 6C54 38 62 46 94 50 62 54 54 62 50 94 46 62 38 54 6 50 38 46 46 38 50 6Z'
				fill='url(#slot-gold)'
			/>
			<path
				d='M50 6C54 38 62 46 94 50H50Z'
				fill='#fff'
				opacity='0.35'
			/>
		</>
	),
	HEART: (
		<>
			<path
				d='M50 88S10 63 10 36A21 21 0 0 1 50 27 21 21 0 0 1 90 36C90 63 50 88 50 88Z'
				fill='url(#slot-pink)'
			/>
			<path
				d='M22 36a11 11 0 0 1 11-10'
				fill='none'
				stroke='#fff'
				strokeOpacity='0.75'
				strokeWidth='6'
				strokeLinecap='round'
			/>
		</>
	),
};

/** Degradados de los símbolos: se dibujan una sola vez por pantalla. */
export const SlotGradients = () => (
	<svg
		aria-hidden='true'
		className='absolute size-0'
	>
		<defs>
			{[
				['slot-w', '#a23fc4', '#f09a4a'],
				['slot-gold', '#ffc27d', '#b85f1c'],
				['slot-pink', '#ff8ec4', '#c92a72'],
			].map(([id, from, to]) => (
				<linearGradient
					key={id}
					id={id}
					gradientUnits='userSpaceOnUse'
					x1='40'
					y1='14'
					x2='58'
					y2='90'
				>
					<stop
						offset='0.15'
						stopColor={from}
					/>
					<stop
						offset='1'
						stopColor={to}
					/>
				</linearGradient>
			))}
		</defs>
	</svg>
);

interface Props {
	symbol: SlotSymbol;
	className?: string;
}

/** Necesita `SlotGradients` en la misma pantalla. */
export const SlotIcon = ({ symbol, className = 'size-10' }: Props) => (
	<svg
		aria-hidden='true'
		viewBox='0 0 100 100'
		className={className}
	>
		{DRAWINGS[symbol]}
	</svg>
);
