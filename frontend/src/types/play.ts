export type GameType = 'ROULETTE' | 'DICE' | 'SLOT';

export type RouletteBetType =
	| 'NUMBER'
	| 'COLOR'
	| 'WHITE'
	| 'EVEN'
	| 'ODD'
	| 'LOWER_NUMBERS'
	| 'HIGH_NUMBERS'
	| 'FIRST_DOZEN'
	| 'SECOND_DOZEN'
	| 'THIRD_DOZEN'
	| 'FIRST_ROW'
	| 'SECOND_ROW'
	| 'THIRD_ROW';

export type SlotSymbol = 'W' | 'CHIP' | 'STAR' | 'HEART';

/** `winningAmount`: lo cobrado, con la apuesta incluida. */
export interface PlayResult {
	result: 'WIN' | 'LOSE';
	newCredit: number;
	winningAmount: number;
}

export interface RouletteBet {
	betAmount: number;
	betTypeRoulette: RouletteBetType;
	betNumber?: number;
}

export interface RouletteResult extends PlayResult {
	winningNumber: number;
	numberColor: 'COLOR' | 'WHITE';
}

/** TOTAL: la suma va en `betDice1`. INDIVIDUAL: un valor por dado. */
export interface DiceBet {
	betAmount: number;
	betType: 'TOTAL' | 'INDIVIDUAL';
	betDice1: number;
	betDice2?: number;
}

export interface DiceResult extends PlayResult {
	dice1: number;
	dice2: number;
	totalDice: number;
}

export interface SlotResult extends PlayResult {
	reels: SlotSymbol[];
}

export interface Odds {
	bet: string;
	/** De 0 a 1. */
	winChance: number;
	/** Parte de lo apostado que vuelve en promedio, de 0 a 1. */
	returnRate: number;
	lossPer100: number;
	prizes: { multiplier: number; chance: number }[];
}

export type OddsByGame = Record<GameType, Odds[]>;

export interface Limit {
	value: number;
	/** Valor que va a regir desde `nextAt`, si hay un cambio en espera. */
	next: number | null;
	nextAt: string | null;
}

export interface Limits {
	dailyLoss: Limit;
	maxBet: Limit;
	sessionMinutes: Limit;
	/** Neto; negativo si va ganando. */
	lostToday: number;
	sessionPlayed: number;
	restUntil: string | null;
	breakUntil: string | null;
}

export interface Totals {
	minutes: number;
	plays: number;
	wagered: number;
	paid: number;
	/** Lo cobrado menos lo apostado. */
	net: number;
	/** El resultado promedio de esas mismas apuestas. */
	expectedNet: number;
}

export interface Stats {
	total: Totals;
	/** `date`: `AAAA-MM-DD`, en hora de Buenos Aires. Todos los días del período, también sin jugadas. */
	days: { date: string; totals: Totals }[];
	games: { game: GameType; totals: Totals }[];
}

export type StatsDays = 7 | 30;

export interface PlayRecord {
	id: number;
	game: GameType;
	bet: string;
	outcome: string;
	amount: number;
	payout: number;
	/** `null` en las jugadas de 2024. */
	playedAt: string | null;
}

export interface PlayPage {
	plays: PlayRecord[];
	page: number;
	totalPages: number;
}

export type LimitName = 'dailyLoss' | 'maxBet' | 'sessionMinutes';
