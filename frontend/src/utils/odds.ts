/**
 * Lo que vuelve en promedio de cada crédito apostado, para la portada, donde todavía no hay sesión.
 * Son las cuentas de los juegos de la API (docs/specs/conscious-play.md): adentro se piden a `/game/odds`.
 */
export const GAMES = [
	{
		id: 'roulette',
		name: 'Ruleta',
		bet: 'cualquier apuesta',
		returns: 36 / 37,
	},
	{ id: 'dice', name: 'Dados', bet: 'al 7', returns: 30 / 36 },
	{ id: 'slot', name: 'Tragamonedas', bet: 'una línea', returns: 0.916 },
] as const;

export type GameId = (typeof GAMES)[number]['id'];

const WEEKS_PER_MONTH = 52 / 12;

/** Lo apostado, lo que vuelve y lo que cuesta jugar un mes, en promedio. */
export function monthlyCost(
	returns: number,
	bet: number,
	playsPerWeek: number,
) {
	const wagered = bet * playsPerWeek * WEEKS_PER_MONTH;
	const back = wagered * returns;
	return { wagered, back, cost: wagered - back };
}
