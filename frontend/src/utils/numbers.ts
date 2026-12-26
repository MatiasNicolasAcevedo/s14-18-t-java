const whole = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });

export const formatNumber = (value: number) => whole.format(value);

/** 0,1667 → «16,7 %» */
export const formatPercent = (ratio: number) =>
	`${oneDecimal.format(ratio * 100)} %`;
