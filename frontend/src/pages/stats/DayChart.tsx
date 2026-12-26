import { type KeyboardEvent, useState } from 'react';
import type { Stats } from '@/types/play';
import { formatDay, formatShortDay } from '@/utils/dates';
import { countPlays, formatNet, formatNumber } from '@/utils/numbers';

type Day = Stats['days'][number];

const describe = ({ totals: { net, plays } }: Day) => {
	if (!plays) return 'sin jugadas';
	const result =
		net > 0
			? `ganaste ${formatNumber(net)}`
			: net < 0
				? `perdiste ${formatNumber(-net)}`
				: 'quedaste igual';
	return `${result} en ${countPlays(plays)}`;
};

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/** Resultado de cada día: lo ganado sube desde el cero y lo perdido baja. */
export function DayChart({ days }: Pick<Stats, 'days'>) {
	const [picked, setPicked] = useState<string>();
	const found = days.findIndex(({ date }) => date === picked);
	// Sin elegir ninguno, o si quedó fuera del período, el último
	const index = found < 0 ? days.length - 1 : found;
	const current = days[index];
	const nets = days.map(({ totals }) => totals.net);
	const top = Math.max(0, ...nets);
	const bottom = Math.min(0, ...nets);
	const range = top - bottom || 1;
	const percent = (value: number) => (value / range) * 100;

	const move = (event: KeyboardEvent<HTMLDivElement>) => {
		const step = STEPS[event.key];
		const next = index + step;
		if (!step || !days[next]) return;
		event.preventDefault();
		setPicked(days[next].date);
		(event.currentTarget.children[next] as HTMLElement).focus();
	};

	return (
		<div>
			<p className='min-h-14'>
				<span className='block text-ink-soft first-letter:uppercase'>
					{formatDay(current.date)}
				</span>
				<strong className='block text-lg first-letter:uppercase'>
					{describe(current)}
				</strong>
			</p>
			<div className='relative mt-3'>
				<div
					role='group'
					aria-label='Resultado por día. Con las flechas se recorre'
					onKeyDown={move}
					className='flex h-44 gap-0.5 sm:gap-1'
				>
					{days.map((day, position) => {
						const { net } = day.totals;
						return (
							<button
								key={day.date}
								type='button'
								tabIndex={position === index ? 0 : -1}
								aria-label={`${formatDay(day.date)}: ${describe(day)}`}
								aria-pressed={position === index}
								onClick={() => setPicked(day.date)}
								onFocus={() => setPicked(day.date)}
								onPointerEnter={() => setPicked(day.date)}
								className={`relative min-w-0 flex-1 rounded-md ${position === index ? 'bg-brand-soft' : ''}`}
							>
								{net !== 0 && (
									<span
										// Aunque sea chico al lado de los otros, un resultado se ve
										className={`absolute inset-x-0 mx-auto min-h-[3px] w-3/4 max-w-10 ${net > 0 ? 'rounded-t-sm bg-gain' : 'rounded-b-sm bg-loss'}`}
										style={{
											height: `${percent(Math.abs(net))}%`,
											...(net > 0
												? { bottom: `${percent(-bottom)}%` }
												: { top: `${percent(top)}%` }),
										}}
									/>
								)}
							</button>
						);
					})}
				</div>
				<div
					aria-hidden='true'
					className='pointer-events-none absolute inset-x-0 border-t border-ink-soft'
					style={{ top: `${percent(top)}%` }}
				/>
			</div>
			<p
				aria-hidden='true'
				className='mt-2 flex justify-between text-sm text-ink-soft'
			>
				<span>{formatShortDay(days[0].date)}</span>
				<span>{formatShortDay(days.at(-1)!.date)}</span>
			</p>
			<p className='mt-2 flex flex-wrap gap-x-5 text-sm'>
				{[
					['bg-gain', 'Ganaste'],
					['bg-loss', 'Perdiste'],
				].map(([color, label]) => (
					<span
						key={label}
						className='flex items-center gap-1.5'
					>
						<span className={`size-3 rounded-sm ${color}`} />
						{label}
					</span>
				))}
			</p>
			<details className='mt-3'>
				<summary className='cursor-pointer py-2 font-bold text-brand-deep'>
					Ver como tabla
				</summary>
				<table className='w-full text-left tabular-nums'>
					<thead className='text-sm text-ink-soft'>
						<tr>
							<th className='py-1 font-semibold'>Día</th>
							<th className='py-1 text-right font-semibold'>Jugadas</th>
							<th className='py-1 text-right font-semibold'>Resultado</th>
						</tr>
					</thead>
					<tbody>
						{days.map(({ date, totals }) => (
							<tr
								key={date}
								className='border-t'
							>
								<th className='py-1.5 font-normal'>{formatShortDay(date)}</th>
								<td className='text-right'>{totals.plays}</td>
								<td className='text-right font-bold'>
									{formatNet(totals.net)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</details>
		</div>
	);
}
