interface Query {
	data?: unknown;
	/** Lo recibido para lo que se pide ahora, no lo del pedido anterior. */
	currentData?: unknown;
	error?: unknown;
	refetch: () => unknown;
}

/** Lo que no se pudo cargar entre varios pedidos: por qué, y cómo pedirlo de nuevo. */
export function failureOf(...queries: Query[]) {
	const failed = queries.filter(
		({ error, currentData }) => error && currentData === undefined,
	);
	return failed[0]
		? {
				error: failed[0].error,
				onRetry: () => failed.forEach(query => query.refetch()),
			}
		: undefined;
}
