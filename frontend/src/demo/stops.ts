export interface Stop {
	path: string;
	title: string;
	text: string;
}

/** Recorrido de la demo: cada parada abre su pantalla, y se puede usar mientras tanto. */
export const STOPS: Stop[] = [
	{
		path: '/panel',
		title: 'Todo a la vista',
		text: 'Arriba ves lo perdido hoy y el tiempo jugado, contra tus límites. Mora ya tiene un mes de jugadas de ejemplo. Todos los créditos son virtuales.',
	},
	{
		path: '/juegos/ruleta',
		title: 'Primero, la cuenta',
		text: 'Elegí una apuesta: antes de jugar ves la probabilidad de ganar y lo que se pierde en promedio. Probá una vuelta.',
	},
	{
		path: '/limites',
		title: 'Límites que se cumplen',
		text: 'Bajar un límite vale en el momento. Subirlo tarda 24 horas, para no decidir en caliente. Y una pausa no se puede cancelar.',
	},
	{
		path: '/estadisticas',
		title: 'Lo que pasó y lo esperable',
		text: 'El resultado real, al lado del que predice la matemática. Más abajo, lo mismo llevado a plata.',
	},
	{
		path: '/foro',
		title: 'Nadie juega solo',
		text: 'La comunidad conversa en el foro. En «Ayuda y soporte», al pie, están las líneas públicas de ayuda.',
	},
];
