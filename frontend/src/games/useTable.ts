import { useGetLimitsQuery, useGetOddsQuery } from '@/services/api';
import type { GameType } from '@/types/play';

const EVERY_MINUTE = 60_000;

/** Lo que toda mesa necesita antes de jugar: las cuentas del juego y los límites, que cambian con el reloj. */
export function useTable(game: GameType) {
	const { data: odds, ...oddsQuery } = useGetOddsQuery();
	const { data: limits, ...limitsQuery } = useGetLimitsQuery(undefined, {
		pollingInterval: EVERY_MINUTE,
	});
	const missing = [!limits && limitsQuery, !odds && oddsQuery].filter(
		query => query && query.isError,
	);
	return {
		/** Si falta algo para poder jugar: por qué, y cómo pedirlo de nuevo. */
		failure: missing[0] && {
			error: missing[0].error,
			retry: () => missing.forEach(query => query && query.refetch()),
		},
		limits,
		maxBet: limits?.maxBet.value ?? 1,
		blocked: !limits || Boolean(limits.breakUntil ?? limits.restUntil),
		oddsOf: (bet: string) => odds?.[game].find(entry => entry.bet === bet),
	};
}
