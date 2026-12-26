import { GameCards } from '@/games/GameCards';
import { PlayStatus } from '@/games/PlayStatus';
import { useLimits } from '@/games/useLimits';
import { useGetOddsQuery } from '@/services/api';
import { failureOf } from '@/services/failure';
import { QueryError } from '@/components/Notice/QueryError';

export default function GamesPage() {
	const limitsQuery = useLimits();
	const limits = limitsQuery.data;
	const failure = failureOf(limitsQuery, useGetOddsQuery());
	return (
		<>
			<title>Juegos · Aware Gaming</title>
			<h1 className='mb-5 text-4xl font-black sm:text-5xl'>Juegos</h1>
			{failure && <QueryError {...failure} />}
			{limits && <PlayStatus limits={limits} />}
			<div className='mt-6'>
				<GameCards />
			</div>
		</>
	);
}
