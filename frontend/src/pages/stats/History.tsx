import { useState } from 'react';
import { Pager } from '@/components/Pager/Pager';
import { describePlay, GAME_NAMES } from '@/games/names';
import { useGetPlaysQuery } from '@/services/api';
import { failureOf } from '@/services/failure';
import { QueryError } from '@/components/Notice/QueryError';
import { formatDateTime } from '@/utils/dates';
import { formatNet, formatNumber } from '@/utils/numbers';

export function History() {
	const [page, setPage] = useState(0);
	const query = useGetPlaysQuery(page);
	const { data, isFetching } = query;
	const failure = failureOf(query);

	return (
		<section className='rounded-3xl bg-white p-5 shadow-card sm:p-6'>
			<h2 className='text-2xl font-black'>Tus jugadas</h2>
			{failure && (
				<div className='mt-3'>
					<QueryError {...failure} />
				</div>
			)}
			{!failure && data?.plays.length === 0 && (
				<p className='mt-2'>
					Todavía no jugaste. Acá va a quedar cada apuesta.
				</p>
			)}
			<ul className={`mt-3 ${isFetching ? 'opacity-60' : ''}`}>
				{!failure &&
					data?.plays.map(play => (
						<li
							key={play.id}
							className='flex items-center justify-between gap-4 border-t py-3 first:border-0'
						>
							<div>
								<p className='font-bold'>{describePlay(play)}</p>
								<p className='text-sm text-ink-soft'>
									{GAME_NAMES[play.game]} ·{' '}
									{play.playedAt ? formatDateTime(play.playedAt) : 'en 2024'}
								</p>
							</div>
							<p className='shrink-0 text-right tabular-nums'>
								<b className='block text-lg'>
									{formatNet(play.payout - play.amount)}
								</b>
								<span className='text-sm text-ink-soft'>
									apostaste {formatNumber(play.amount)}
								</span>
							</p>
						</li>
					))}
			</ul>
			{data && (
				<Pager
					page={page}
					totalPages={data.totalPages}
					onChange={setPage}
				/>
			)}
		</section>
	);
}
