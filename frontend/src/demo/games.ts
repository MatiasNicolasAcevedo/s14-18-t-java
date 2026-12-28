import { colorOf } from '@/games/roulette';
import type {
	DiceBet,
	GameType,
	Odds,
	OddsByGame,
	RouletteBetType,
	SlotSymbol,
} from '@/types/play';

/**
 * Las mismas cuentas que `games/` del back: se cuentan todos los resultados posibles.
 * e2e/tests/contract.spec.ts comprueba que las dos APIs den igual.
 */
export interface Spin {
	game: GameType;
	bet: string;
	outcome: string;
	/** Veces que se cobra la apuesta, con la apuesta incluida; 0 si perdió. */
	multiplier: number;
	returnRate: number;
}

const range = (from: number, to: number) =>
	Array.from({ length: to - from + 1 }, (_, index) => from + index);

/** Cada elemento de `multipliers` es un resultado, todos igual de probables. */
function oddsOf(bet: string, multipliers: number[]): Odds {
	const total = multipliers.length;
	const count = (wanted: number) =>
		multipliers.filter(multiplier => multiplier === wanted).length;
	const returnRate = multipliers.reduce((sum, value) => sum + value, 0) / total;
	return {
		bet,
		winChance: (total - count(0)) / total,
		returnRate,
		lossPer100: Math.round((1 - returnRate) * 1000) / 10,
		prizes: [...new Set(multipliers)]
			.filter(multiplier => multiplier > 0)
			.sort((a, b) => b - a)
			.map(multiplier => ({ multiplier, chance: count(multiplier) / total })),
	};
}

const isColor = (landed: number) => colorOf(landed) === 'violet';

/** Las apuestas a un grupo: cuánto pagan y qué números las ganan. El 0 no gana ninguna. */
const GROUPS: Record<
	Exclude<RouletteBetType, 'NUMBER'>,
	[pays: number, wins: (landed: number) => boolean]
> = {
	COLOR: [2, isColor],
	WHITE: [2, landed => !isColor(landed)],
	EVEN: [2, landed => landed % 2 === 0],
	ODD: [2, landed => landed % 2 === 1],
	LOWER_NUMBERS: [2, landed => landed <= 18],
	HIGH_NUMBERS: [2, landed => landed >= 19],
	FIRST_DOZEN: [3, landed => landed <= 12],
	SECOND_DOZEN: [3, landed => landed >= 13 && landed <= 24],
	THIRD_DOZEN: [3, landed => landed >= 25],
	FIRST_ROW: [3, landed => landed % 3 === 1],
	SECOND_ROW: [3, landed => landed % 3 === 2],
	THIRD_ROW: [3, landed => landed % 3 === 0],
};

export const ROULETTE_BETS = ['NUMBER', ...Object.keys(GROUPS)];

function rouletteMultiplier(
	type: RouletteBetType,
	number: number | undefined,
	landed: number,
) {
	if (type === 'NUMBER') return number === landed ? 36 : 0;
	const [pays, wins] = GROUPS[type];
	return landed !== 0 && wins(landed) ? pays : 0;
}

const rouletteOdds = (type: RouletteBetType, number = 0) =>
	oddsOf(
		type,
		range(0, 36).map(landed => rouletteMultiplier(type, number, landed)),
	);

export const spinRoulette = (
	type: RouletteBetType,
	number: number | undefined,
	landed: number,
): Spin => ({
	game: 'ROULETTE',
	bet: type === 'NUMBER' ? `NUMBER:${number}` : type,
	outcome: String(landed),
	multiplier: rouletteMultiplier(type, number, landed),
	returnRate: rouletteOdds(type, number).returnRate,
});

export const numberColor = (landed: number) =>
	isColor(landed) ? ('COLOR' as const) : ('WHITE' as const);

/** Lo que paga cada suma, del 2 al 12. */
const TOTAL_PAYS = [35, 17, 11, 8, 7, 5, 7, 8, 11, 17, 35];
const PAIR_PAYS = 35;
const ROLLS = range(1, 6).flatMap(first =>
	range(1, 6).map(second => [first, second]),
);

const totalOdds = (total: number) =>
	oddsOf(
		`TOTAL:${total}`,
		ROLLS.map(([first, second]) =>
			first + second === total ? TOTAL_PAYS[total - 2] : 0,
		),
	);

const PAIR_ODDS = oddsOf(
	'PAIR',
	ROLLS.map(([first, second]) => (first === 1 && second === 1 ? PAIR_PAYS : 0)),
);

export function rollDice(
	{ betType, betDice1, betDice2 }: Omit<DiceBet, 'betAmount'>,
	first: number,
	second: number,
): Spin {
	const outcome = `${first}-${second}`;
	return betType === 'TOTAL'
		? {
				game: 'DICE',
				bet: `TOTAL:${betDice1}`,
				outcome,
				multiplier: first + second === betDice1 ? TOTAL_PAYS[betDice1 - 2] : 0,
				returnRate: totalOdds(betDice1).returnRate,
			}
		: {
				game: 'DICE',
				bet: `PAIR:${betDice1}-${betDice2}`,
				outcome,
				multiplier: first === betDice1 && second === betDice2 ? PAIR_PAYS : 0,
				returnRate: PAIR_ODDS.returnRate,
			};
}

const SYMBOL_PAYS: Record<SlotSymbol, number> = {
	W: 150,
	CHIP: 30,
	STAR: 10,
	HEART: 4,
};
/** Las diez posiciones de cada rodillo. */
const REEL: SlotSymbol[] = [
	'W',
	'CHIP',
	'CHIP',
	'STAR',
	'STAR',
	'STAR',
	'HEART',
	'HEART',
	'HEART',
	'HEART',
];
export const STOPS = REEL.length;

const lineMultiplier = ([first, second, third]: SlotSymbol[]) =>
	first === second && second === third ? SYMBOL_PAYS[first] : 0;

const SLOT_ODDS = oddsOf(
	'LINE',
	REEL.flatMap(first =>
		REEL.flatMap(second =>
			REEL.map(third => lineMultiplier([first, second, third])),
		),
	),
);

export function spinSlot(...stops: [number, number, number]) {
	const reels = stops.map(stop => REEL[stop]);
	const spin: Spin = {
		game: 'SLOT',
		bet: 'LINE',
		outcome: reels.join('-'),
		multiplier: lineMultiplier(reels),
		returnRate: SLOT_ODDS.returnRate,
	};
	return { spin, reels };
}

export const ODDS: OddsByGame = {
	ROULETTE: (ROULETTE_BETS as RouletteBetType[]).map(type =>
		rouletteOdds(type),
	),
	DICE: [...range(2, 12).map(totalOdds), PAIR_ODDS],
	SLOT: [SLOT_ODDS],
};
