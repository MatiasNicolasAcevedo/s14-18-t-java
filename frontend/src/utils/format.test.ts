import { expect, it } from 'vitest';
import { formatDateTime } from './dates';
import { countPlays, formatMoney, formatNet } from './numbers';

it.each([
	[30, '+30'],
	[-1234.6, '−1.235'],
	[-0.3, '−0,3'],
	[0.04, '0'],
	[-0.04, '0'],
	[-0, '0'],
])('el resultado %d se lee %s', (value, text) => {
	expect(formatNet(value)).toBe(text);
});

it('el dinero no muestra un cero negativo', () => {
	expect(formatMoney(-0)).toBe(formatMoney(0));
	expect(formatMoney(-0.4)).toBe(formatMoney(0));
});

it('una sola jugada va en singular', () => {
	expect(countPlays(1)).toBe('1 jugada');
	expect(countPlays(2)).toBe('2 jugadas');
});

it('la hora es la de Buenos Aires, esté donde esté el navegador', () => {
	expect(formatDateTime('2026-12-25T02:59:00Z')).toBe('24 dic, 23:59');
});
