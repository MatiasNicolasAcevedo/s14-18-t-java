import { GameCards } from '@/games/GameCards';
import { PlayStatus } from '@/games/PlayStatus';
import { useGetLimitsQuery } from '@/services/api';

export default function GamesPage() {
	const { data: limits } = useGetLimitsQuery();
	return (
		<>
			<title>Juegos · Aware Gaming</title>
			<h1 className='mb-5 text-4xl font-black sm:text-5xl'>Juegos</h1>
			{limits && <PlayStatus limits={limits} />}
			<div className='mt-6'>
				<GameCards />
			</div>
		</>
	);
}
