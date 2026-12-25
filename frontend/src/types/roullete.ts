export interface Roullete {
	selectedBetType: string;
	selectedBetAmount: string;
	selectedBetNumber: string;
	result: string;
	winningNumber: number | null;
	winningAmount: number;
	numberColor: string;
}

export interface PlayRoulleteDTO {
	betTypeRoulette:
		| 'WHITE'
		| 'COLOR'
		| 'EVEN'
		| 'ODD'
		| 'NUMBER'
		| 'LOWER_NUMBERS'
		| 'HIGH_NUMBERS'
		| 'FIRST_DOZEN'
		| 'SECOND_DOZEN'
		| 'THIRD_DOZEN'
		| 'FIRST_ROW'
		| 'SECOND_ROW'
		| 'THIRD_ROW';
	betAmount: number;
	betNumber?: number;
}

export interface RoulleteResult {
	result: 'WIN' | 'LOSE';
	winningNumber: number;
	winningAmount: number;
	numberColor: string;
	newCredit: number;
}
