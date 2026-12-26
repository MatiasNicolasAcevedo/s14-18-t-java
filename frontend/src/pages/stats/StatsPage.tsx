import { useState } from 'react';
import { Choice } from '@/components/Choice/Choice';
import { Loading } from '@/components/Loading/Loading';
import { QueryError } from '@/components/Notice/QueryError';
import { GAME_NAMES } from '@/games/names';
import { useGetStatsQuery } from '@/services/api';
import { failureOf } from '@/services/failure';
import type { StatsDays } from '@/types/play';
import { formatNet, formatNumber } from '@/utils/numbers';
import { DayChart } from './DayChart';
import { History } from './History';
import { MoneyCalculator } from './MoneyCalculator';

const PERIODS: StatsDays[] = [7, 30];

export default function StatsPage() {
	const [period, setPeriod] = useState<StatsDays>(7);
	const query = useGetStatsQuery(period);
	const { data: stats, isFetching } = query;
	const failure = failureOf(query);

	return (
		<>
			<title>Tus números · Aware Gaming</title>
			<div className='mb-6 flex flex-wrap items-end justify-between gap-4'>
				<h1 className='text-4xl font-black sm:text-5xl'>Tus números</h1>
				<fieldset className='flex gap-2'>
					<legend className='sr-only'>Período</legend>
					{PERIODS.map(days => (
						<Choice
							key={days}
							name='period'
							checked={days === period}
							onChange={() => setPeriod(days)}
							className='border-line bg-white px-4!'
						>
							{days} días
						</Choice>
					))}
				</fieldset>
			</div>
			{!stats && !failure && <Loading />}
			{failure && <QueryError {...failure} />}
			{stats && !failure && (
				<div
					className={`grid items-start gap-5 lg:grid-cols-2 ${isFetching ? 'opacity-60' : ''}`}
				>
					<section className='rounded-3xl bg-white p-5 shadow-card sm:p-6 lg:col-span-2'>
						<div className='grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]'>
							<div>
								<h2 className='font-semibold'>Resultado</h2>
								<p className='text-6xl font-black tracking-tight'>
									{formatNet(stats.total.net)}
								</p>
								<p className='mt-2'>
									Con esas mismas apuestas, lo esperable era{' '}
									<b>{formatNet(stats.total.expectedNet)}</b>. La diferencia es
									suerte, y a la larga se borra.
								</p>
								<dl className='mt-5 grid grid-cols-2 gap-4'>
									{[
										['Jugadas', stats.total.plays],
										['Minutos', stats.total.minutes],
										['Apostado', stats.total.wagered],
										['Cobrado', stats.total.paid],
									].map(([name, value]) => (
										<div key={name}>
											<dt className='text-ink-soft'>{name}</dt>
											<dd className='text-2xl font-extrabold'>
												{formatNumber(Number(value))}
											</dd>
										</div>
									))}
								</dl>
							</div>
							<DayChart days={stats.days} />
						</div>
					</section>
					<section className='rounded-3xl bg-white p-5 shadow-card sm:p-6'>
						<h2 className='mb-3 text-2xl font-black'>Por juego</h2>
						<table className='w-full text-left tabular-nums'>
							<thead className='text-sm text-ink-soft'>
								<tr>
									<th className='pb-1 font-semibold'>Juego</th>
									<th className='pb-1 pl-2 text-right font-semibold max-sm:hidden'>
										Apostado
									</th>
									<th className='pb-1 pl-2 text-right font-semibold'>
										Resultado
									</th>
									<th className='pb-1 pl-2 text-right font-semibold'>
										Esperable
									</th>
								</tr>
							</thead>
							<tbody>
								{stats.games.map(({ game, totals }) => (
									<tr
										key={game}
										className='border-t'
									>
										<th className='py-3 pr-2 font-bold'>{GAME_NAMES[game]}</th>
										<td className='text-right max-sm:hidden'>
											{formatNumber(totals.wagered)}
										</td>
										<td className='text-right font-extrabold'>
											{formatNet(totals.net)}
										</td>
										<td className='text-right'>
											{formatNet(totals.expectedNet)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</section>
					<MoneyCalculator
						total={stats.total}
						days={stats.days}
					/>
				</div>
			)}
			<div className='mt-5'>
				<History />
			</div>
		</>
	);
}
