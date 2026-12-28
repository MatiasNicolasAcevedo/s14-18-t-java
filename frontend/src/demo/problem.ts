/** Rechazo de la API simulada, con la misma forma que los del back (docs/ARCHITECTURE.md, Errores). */
export class Problem extends Error {
	status: number;
	code: string;
	extra: { errors?: Record<string, string>; availableAt?: string };

	constructor(
		status: number,
		code: string,
		detail: string,
		extra: Problem['extra'] = {},
	) {
		super(detail);
		this.status = status;
		this.code = code;
		this.extra = extra;
	}
}

export const notFound = (detail: string) =>
	new Problem(404, 'NOT_FOUND', detail);

export const conflict = (code: string, detail: string, until?: number) =>
	new Problem(
		409,
		code,
		detail,
		until ? { availableAt: new Date(until).toISOString() } : {},
	);

export const badRequest = (detail = 'Revisá los datos enviados') =>
	new Problem(400, 'INVALID_REQUEST', detail);

/** Lo que llega en un pedido: todavía no se sabe qué hay adentro. */
export type Body = Record<string, unknown>;

/** El motivo si el valor no sirve; `undefined` si está bien. */
type Rule = (value: unknown) => string | undefined;

/** Lanza un 400 con el motivo de cada campo que no cumple su regla. */
export function check(body: Body, rules: Record<string, Rule>) {
	const errors = Object.fromEntries(
		Object.entries(rules).flatMap(([field, rule]) => {
			const reason = rule(body[field]);
			return reason ? [[field, reason]] : [];
		}),
	);
	if (Object.keys(errors).length > 0)
		throw new Problem(400, 'INVALID_REQUEST', 'Revisá los datos enviados', {
			errors,
		});
}

/** No revisa lo que no llega: para los cambios parciales. */
export const optional =
	(rule: Rule): Rule =>
	value =>
		value === undefined || value === null ? undefined : rule(value);

export const text =
	(missing: string, max = Infinity): Rule =>
	value => {
		if (typeof value !== 'string' || !/\S/.test(value)) return missing;
		return value.length > max ? `Usá hasta ${max} caracteres` : undefined;
	};

export const integer =
	(min: number, max: number, outside: string, missing = outside): Rule =>
	value => {
		if (value === undefined || value === null) return missing;
		return Number.isInteger(value) &&
			(value as number) >= min &&
			(value as number) <= max
			? undefined
			: outside;
	};

export const oneOf =
	(options: readonly unknown[], missing: string): Rule =>
	value =>
		options.includes(value) ? undefined : missing;
