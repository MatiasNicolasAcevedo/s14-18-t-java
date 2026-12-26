import { Loading } from '@/components/Loading/Loading';
import { QueryError } from '@/components/Notice/QueryError';
import { PlayStatus } from '@/games/PlayStatus';
import { useGetLimitsQuery } from '@/services/api';
import { BreakForm } from './BreakForm';
import { LimitForm } from './LimitForm';

/** Los rangos son los que acepta la API (docs/specs/conscious-play.md). */
const LIMITS = [
	{
		name: 'dailyLoss',
		title: 'Pérdida por día',
		text: 'Una apuesta que podría pasarlo no se juega.',
		unit: 'créditos',
		min: 10,
		max: 1000,
		step: 10,
	},
	{
		name: 'maxBet',
		title: 'Apuesta máxima',
		text: 'Lo más que se puede jugar de una vez.',
		unit: 'créditos',
		min: 1,
		max: 100,
		step: 1,
	},
	{
		name: 'sessionMinutes',
		title: 'Tiempo seguido',
		text: 'Al llegar, el juego descansa 15 minutos.',
		unit: 'minutos',
		min: 5,
		max: 120,
		step: 5,
	},
] as const;

export default function LimitsPage() {
	const { data: limits, error, refetch } = useGetLimitsQuery();
	return (
		<>
			<title>Tus límites · Aware Gaming</title>
			<h1 className='text-4xl font-black sm:text-5xl'>Tus límites</h1>
			<p className='mt-1 mb-6 text-lg'>
				Los elegís vos, en frío. La app los hace cumplir cuando jugás.
			</p>
			{!limits && !error && <Loading />}
			{!limits && error && (
				<QueryError
					error={error}
					onRetry={refetch}
				/>
			)}
			{limits && (
				<div className='flex flex-col gap-5'>
					{!limits.breakUntil && (
						<PlayStatus
							limits={limits}
							link={false}
						/>
					)}
					<div className='grid gap-5 md:grid-cols-3'>
						{LIMITS.map(({ name, ...rest }) => (
							<LimitForm
								// Al regir otro valor, el control vuelve a empezar desde ahí
								key={`${name}-${limits[name].value}`}
								name={name}
								limit={limits[name]}
								{...rest}
							/>
						))}
					</div>
					<BreakForm breakUntil={limits.breakUntil} />
				</div>
			)}
		</>
	);
}
