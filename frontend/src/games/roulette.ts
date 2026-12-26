import type { RouletteBetType } from '@/types/play';

/** Orden de los números en una rueda europea. */
export const WHEEL = [
	0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24,
	16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];

const VIOLET = new Set([
	2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35,
]);

export type PocketColor = 'zero' | 'violet' | 'white';

export const colorOf = (number: number): PocketColor =>
	number === 0 ? 'zero' : VIOLET.has(number) ? 'violet' : 'white';

export const COLOR_NAMES: Record<PocketColor, string> = {
	zero: 'el cero de la casa',
	violet: 'violeta',
	white: 'blanco',
};

export const GROUP_BETS: {
	type: Exclude<RouletteBetType, 'NUMBER'>;
	label: string;
	detail?: string;
}[] = [
	{ type: 'COLOR', label: 'Violeta' },
	{ type: 'WHITE', label: 'Blanco' },
	{ type: 'EVEN', label: 'Par' },
	{ type: 'ODD', label: 'Impar' },
	{ type: 'LOWER_NUMBERS', label: '1 a 18' },
	{ type: 'HIGH_NUMBERS', label: '19 a 36' },
	{ type: 'FIRST_DOZEN', label: '1 a 12' },
	{ type: 'SECOND_DOZEN', label: '13 a 24' },
	{ type: 'THIRD_DOZEN', label: '25 a 36' },
	{ type: 'FIRST_ROW', label: 'Columna 1', detail: '1, 4, 7…' },
	{ type: 'SECOND_ROW', label: 'Columna 2', detail: '2, 5, 8…' },
	{ type: 'THIRD_ROW', label: 'Columna 3', detail: '3, 6, 9…' },
];
