import { useState } from 'react';
import { api } from '@/services/api';
import { type ApiError, isApiError } from '@/services/apiError';
import { useAppDispatch } from '@/store';
import type { PlayResult } from '@/types/play';
import { canAnimate, wait } from './motion';

export type Phase = 'idle' | 'sending' | 'moving' | 'done';

export interface Round<Bet, Result> {
	/** 1 para la primera jugada de la pantalla: hace avanzar las animaciones. */
	number: number;
	bet: Bet;
	result: Result;
}

/**
 * Una jugada: la manda, espera la animación y recién entonces actualiza los créditos,
 * para que el saldo no cuente el resultado antes de tiempo.
 */
export function useGame<
	Bet extends { betAmount: number },
	Result extends PlayResult,
>(send: (bet: Bet) => { unwrap: () => Promise<Result> }, animationMs: number) {
	const dispatch = useAppDispatch();
	const [phase, setPhase] = useState<Phase>('idle');
	const [round, setRound] = useState<Round<Bet, Result>>();
	const [rejection, setRejection] = useState<ApiError>();

	const play = async (bet: Bet) => {
		setPhase('sending');
		setRejection(undefined);
		try {
			const result = await send(bet).unwrap();
			setRound(last => ({ number: (last?.number ?? 0) + 1, bet, result }));
			setPhase('moving');
			if (canAnimate()) await wait(animationMs);
			setPhase('done');
		} catch (error) {
			setPhase('idle');
			if (isApiError(error)) setRejection(error);
		}
		dispatch(api.util.invalidateTags(['Profile', 'Play']));
	};

	return { phase, round, rejection, play };
}
