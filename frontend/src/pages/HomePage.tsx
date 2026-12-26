import { Link } from 'react-router';
import { buttonStyles } from '@/components/Button/styles';
import { GameCards } from '@/games/GameCards';
import { PlayStatus } from '@/games/PlayStatus';
import {
	useGetOddsQuery,
	useGetProfileQuery,
	useGetStatsQuery,
} from '@/services/api';
import { useLimits } from '@/games/useLimits';
import { QueryError } from '@/components/Notice/QueryError';
import { failureOf } from '@/services/failure';
import { countPlays, formatNet } from '@/utils/numbers';
import { DayChart } from './stats/DayChart';

export default function HomePage() {
	const { data: user } = useGetProfileQuery();
	const limitsQuery = useLimits();
	const statsQuery = useGetStatsQuery(7);
	const limits = limitsQuery.data;
	const stats = statsQuery.data;
	const failure = failureOf(limitsQuery, statsQuery, useGetOddsQuery());

	return (
		<>
			<title>Panel · Aware Gaming</title>
			<h1 className='wrap-anywhere mb-5 text-4xl font-black sm:text-5xl'>
				Hola, {user?.firstName}
			</h1>
			{failure && <QueryError {...failure} />}
			{limits && <PlayStatus limits={limits} />}
			<h2 className='mt-8 mb-3 text-2xl font-black'>Jugar</h2>
			<GameCards />
			{stats && (
				<section className='mt-8 rounded-3xl bg-white p-5 shadow-card sm:p-6'>
					<div className='grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]'>
						<div>
							<h2 className='text-2xl font-black'>Tu semana</h2>
							{stats.total.plays ? (
								<>
									<p className='mt-2 text-6xl font-black tracking-tight'>
										{formatNet(stats.total.net)}
									</p>
									<p className='mt-2'>
										créditos en {countPlays(stats.total.plays)}. Lo esperable
										era <b>{formatNet(stats.total.expectedNet)}</b>.
									</p>
								</>
							) : (
								<p className='mt-2'>
									No jugaste en los últimos 7 días. Cuando lo hagas, acá vas a
									ver el resultado de cada día.
								</p>
							)}
							<Link
								to='/estadisticas'
								className={buttonStyles('outline', 'mt-5')}
							>
								Ver tus números
							</Link>
						</div>
						<DayChart days={stats.days} />
					</div>
				</section>
			)}
		</>
	);
}
