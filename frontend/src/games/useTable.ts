import { useGetOddsQuery } from '@/services/api';
import { failureOf } from '@/services/failure';
import type { GameType } from '@/types/play';
import { useLimits } from './useLimits';

/** Lo que toda mesa necesita antes de jugar: las cuentas del juego y los límites. */
export function useTable(game: GameType) {
	const oddsQuery = useGetOddsQuery();
	const limitsQuery = useLimits();
	const limits = limitsQuery.data;
	return {
		/** Si falta algo para poder jugar. */
		failure: failureOf(limitsQuery, oddsQuery),
		limits,
		maxBet: limits?.maxBet.value ?? 1,
		blocked: !limits || Boolean(limits.breakUntil ?? limits.restUntil),
		oddsOf: (bet: string) =>
			oddsQuery.data?.[game].find(entry => entry.bet === bet),
	};
}
