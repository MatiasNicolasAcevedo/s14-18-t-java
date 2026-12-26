import { useGetLimitsQuery } from '@/services/api';

const EVERY_MINUTE = 60_000;

/** Los límites y lo que va del día. Cambian con el reloj: se piden al entrar y cada minuto. */
export const useLimits = () =>
	useGetLimitsQuery(undefined, {
		pollingInterval: EVERY_MINUTE,
		refetchOnMountOrArgChange: true,
	});
