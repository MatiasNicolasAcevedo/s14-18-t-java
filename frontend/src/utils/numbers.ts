const whole = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });

export const formatNumber = (value: number) => whole.format(value);

/** 0,1667 → «16,7 %» */
export const formatPercent = (ratio: number) =>
	`${oneDecimal.format(ratio * 100)} %`;

const money = new Intl.NumberFormat('es-AR', {
	style: 'currency',
	currency: 'ARS',
	maximumFractionDigits: 0,
});

/** En pesos, sin centavos. */
export const formatMoney = (value: number) =>
	// El `|| 0` evita «-$ 0»
	money.format(Math.round(value) || 0);

/** «+30», «−120» o «0». Los chicos llevan un decimal: «−0,3». */
export function formatNet(value: number) {
	const digits = Math.abs(value) < 10 ? oneDecimal : whole;
	const text = digits.format(Math.abs(value));
	if (text === '0') return text;
	return `${value > 0 ? '+' : '−'}${text}`;
}

export const countPlays = (plays: number) =>
	`${whole.format(plays)} ${plays === 1 ? 'jugada' : 'jugadas'}`;
