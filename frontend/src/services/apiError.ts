/** Error de la API (RFC 9457) o de red. `message` ya está escrito para la persona. */
export interface ApiError {
	status: number;
	code: string;
	message: string;
	/** Mensajes por campo cuando el código es INVALID_REQUEST. */
	fields: Record<string, string>;
	/** Desde cuándo se puede de nuevo, en los rechazos que terminan solos. */
	availableAt?: string;
}

const OFFLINE: ApiError = {
	status: 0,
	code: 'OFFLINE',
	message: 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.',
	fields: {},
};

const UNKNOWN = 'Algo salió mal. Probá de nuevo en un rato.';

export function toApiError(status: unknown, data: unknown): ApiError {
	if (typeof status !== 'number') return OFFLINE;
	const problem = (data ?? {}) as {
		code?: string;
		detail?: string;
		errors?: Record<string, string>;
		availableAt?: string;
	};
	return {
		status,
		code: problem.code ?? 'UNKNOWN',
		message: (problem.code && problem.detail) || UNKNOWN,
		fields: problem.errors ?? {},
		availableAt: problem.availableAt,
	};
}

export function isApiError(error: unknown): error is ApiError {
	return (
		typeof error === 'object' &&
		error !== null &&
		'code' in error &&
		'fields' in error
	);
}
