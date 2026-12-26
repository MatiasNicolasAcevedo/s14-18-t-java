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

export const formatMoney = (value: number) => money.format(value);

/** «+30», «−120» o «0». */
export const formatNet = (value: number) =>
	`${value > 0 ? '+' : value < 0 ? '−' : ''}${whole.format(Math.abs(value))}`;
