import { type ReactNode, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { QueryError } from '@/components/Notice/QueryError';
import type { ApiError } from '@/services/apiError';
import type { Limits, PlayResult } from '@/types/play';
import { formatNumber } from '@/utils/numbers';
import { PlayStatus } from './PlayStatus';
import { Rejection } from './Rejection';
import type { Phase, Round } from './useGame';

interface Props {
	title: string;
	subtitle: string;
	limits?: Limits;
	/** Por qué no se puede jugar todavía. */
	failure?: { error: unknown; retry: () => void };
	phase: Phase;
	round?: Round<{ betAmount: number }, PlayResult>;
	rejection?: ApiError;
	/** Qué salió, en palabras. */
	outcome?: string;
	/** La rueda, los dados o los rodillos. */
	scene: ReactNode;
	/** Dónde se elige y se confirma la apuesta. */
	children: ReactNode;
}

function Outcome({
	outcome,
	round,
}: Required<Pick<Props, 'outcome' | 'round'>>) {
	const net = round.result.winningAmount - round.bet.betAmount;
	return (
		<>
			<span className='block'>{outcome}</span>
			<strong
				className={`block text-2xl font-black ${net > 0 ? 'text-brand-deep' : 'text-ink'}`}
			>
				{net > 0
					? `Ganaste ${formatNumber(net)}`
					: `Perdiste ${formatNumber(-net)}`}
			</strong>
			{net > 0 && (
				<span className='block text-ink-soft'>
					Cobraste {formatNumber(round.result.winningAmount)}, con tu apuesta
					incluida.
				</span>
			)}
		</>
	);
}

export function GameLayout({
	title,
	subtitle,
	limits,
	failure,
	phase,
	round,
	rejection,
	outcome,
	scene,
	children,
}: Props) {
	const sceneRef = useRef<HTMLElement>(null);
	const number = round?.number;

	// En el celular la apuesta queda debajo de la escena: al jugar, se la vuelve a mostrar
	useEffect(() => {
		if (number || rejection)
			sceneRef.current?.scrollIntoView?.({ block: 'nearest' });
	}, [number, rejection]);

	return (
		<>
			<title>{`${title} · Aware Gaming`}</title>
			<Link
				to='/juegos'
				className='inline-block py-2 font-bold text-brand-deep underline'
			>
				Todos los juegos
			</Link>
			<h1 className='text-4xl font-black sm:text-5xl'>{title}</h1>
			<p className='mt-1 mb-5 text-lg'>{subtitle}</p>
			{/* Si la jugada chocó con un descanso o una pausa, ya lo dice el rechazo */}
			{limits && !(rejection && (limits.breakUntil ?? limits.restUntil)) && (
				<PlayStatus limits={limits} />
			)}
			{failure && (
				<QueryError
					error={failure.error}
					onRetry={failure.retry}
				/>
			)}
			<div className='mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]'>
				<section
					ref={sceneRef}
					aria-label='Resultado'
					className='scroll-mt-24 rounded-3xl bg-white p-4 shadow-card sm:p-6 lg:sticky lg:top-24'
				>
					{scene}
					<div
						aria-live='polite'
						className='mt-4 min-h-24 text-center text-lg'
					>
						{phase === 'done' && round && outcome && (
							<Outcome
								outcome={outcome}
								round={round}
							/>
						)}
						{phase === 'idle' && !rejection && (
							<p className='text-ink-soft'>Tu resultado aparece acá.</p>
						)}
					</div>
					{rejection && <Rejection error={rejection} />}
				</section>
				<div className='flex min-w-0 flex-col gap-5'>{children}</div>
			</div>
		</>
	);
}
