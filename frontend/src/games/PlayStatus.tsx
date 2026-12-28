import { Link } from 'react-router';
import { Meter } from '@/components/Meter/Meter';
import { Notice } from '@/components/Notice/Notice';
import type { Limits } from '@/types/play';
import { formatMoment } from '@/utils/dates';

/** Lo que va del día y de la sesión contra los límites propios, y si hoy no se puede jugar. */
export function PlayStatus({
	limits,
	link = true,
}: {
	limits: Limits;
	/** Enlace para cambiarlos. */
	link?: boolean;
}) {
	const { breakUntil, restUntil, lostToday, sessionPlayed } = limits;
	const minutesLeft = limits.sessionMinutes.value - sessionPlayed;

	if (breakUntil)
		return (
			<Notice title='Estás en una pausa'>
				<p>Podés volver a jugar {formatMoment(breakUntil)}.</p>
				<Link
					to='/soporte'
					className='mt-1 inline-block py-1 font-bold text-brand-deep underline'
				>
					Si te cuesta parar, hay ayuda
				</Link>
			</Notice>
		);
	if (restUntil)
		return (
			<Notice
				tone='warning'
				title='Hora de descansar'
			>
				<p>
					Llegaste a tu tiempo de juego. Podés volver {formatMoment(restUntil)}.
				</p>
				<Link
					to='/soporte'
					className='mt-1 inline-block py-1 font-bold text-brand-deep underline'
				>
					Si te cuesta parar, hay ayuda
				</Link>
			</Notice>
		);
	return (
		<section
			aria-label='Tus límites de hoy'
			className='rounded-2xl bg-white p-4 shadow-card'
		>
			<div className='grid gap-4 sm:grid-cols-2 sm:gap-10'>
				<Meter
					label='Perdido hoy'
					value={lostToday}
					max={limits.dailyLoss.value}
					unit='créditos'
				/>
				<Meter
					label='Jugando'
					value={sessionPlayed}
					max={limits.sessionMinutes.value}
					unit='minutos'
				/>
			</div>
			{link && (
				<Link
					to='/limites'
					className='mt-2 inline-block py-1 font-bold text-brand-deep underline'
				>
					Cambiar mis límites
				</Link>
			)}
			{sessionPlayed > 0 && minutesLeft <= 5 && (
				<p
					role='status'
					className='mt-3 font-bold text-ember-deep'
				>
					{minutesLeft === 1
						? 'Te queda 1 minuto'
						: `Te quedan ${minutesLeft} minutos`}{' '}
					antes del descanso.
				</p>
			)}
		</section>
	);
}
