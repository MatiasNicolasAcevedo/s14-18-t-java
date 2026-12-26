import type { GameType, PlayRecord, SlotSymbol } from '@/types/play';
import { GROUP_BETS } from './roulette';
import { SYMBOL_NAMES } from './symbols';

export const GAME_NAMES: Record<GameType, string> = {
	ROULETTE: 'Spin Wise',
	DICE: 'Dice Aware',
	SLOT: 'Slot Care',
};

/** Una jugada del historial en palabras: «Violeta, salió el 17». */
export function describePlay({ game, bet, outcome }: PlayRecord): string {
	const [type, value] = bet.split(':');
	const parts = outcome.split('-');
	if (game === 'ROULETTE') {
		const group = GROUP_BETS.find(option => option.type === type)?.label;
		return `${group ?? `Número ${value}`}, salió el ${outcome}`;
	}
	if (game === 'DICE')
		return `${type === 'TOTAL' ? `Suma ${value}` : `Dados ${value.replace('-', ' y ')}`}, salieron ${parts.join(' y ')}`;
	return `Salió ${parts.map(symbol => SYMBOL_NAMES[symbol as SlotSymbol]).join(', ')}`;
}
