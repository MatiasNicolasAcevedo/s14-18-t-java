import { useGetLimitsQuery, useGetOddsQuery } from '@/services/api';
import type { GameType } from '@/types/play';

const EVERY_MINUTE = 60_000;

/** Lo que toda mesa necesita antes de jugar: las cuentas del juego y los límites, que cambian con el reloj. */
export function useTable(game: GameType) {
	const { data: odds } = useGetOddsQuery();
	const { data: limits } = useGetLimitsQuery(undefined, {
		pollingInterval: EVERY_MINUTE,
	});
	return {
		limits,
		maxBet: limits?.maxBet.value ?? 1,
		blocked: !limits || Boolean(limits.breakUntil ?? limits.restUntil),
		oddsOf: (bet: string) => odds?.[game].find(entry => entry.bet === bet),
	};
}
