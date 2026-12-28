import type { PostCategory } from '@/types/forum';
import type { RouletteBetType } from '@/types/play';
import { rollDice, type Spin, spinRoulette, spinSlot } from './games';
import {
	type Account,
	dayOf,
	type Play,
	secretOf,
	type State,
	type StoredPost,
} from './state';

/** Los mismos datos de ejemplo que `DataLoader` en el back. Las personas son inventadas. */

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** Pública a propósito: figura en el README. */
const PASSWORD = 'Demo1234!';

const MORA = 1;
const TEO = 2;
const IRINA = 3;
const BRUNO = 4;
const TEAM = 5;

const PEOPLE = [
	{ alias: 'mora', firstName: 'Mora', lastName: 'Quiroga', age: 29 },
	{ alias: 'teo', firstName: 'Teo', lastName: 'Ledesma', age: 41 },
	{ alias: 'irina', firstName: 'Irina', lastName: 'Salvo', age: 34 },
	{ alias: 'bruno', firstName: 'Bruno', lastName: 'Pereyra', age: 52 },
	{ alias: 'admin', firstName: 'Equipo', lastName: 'Aware', age: 35 },
];

export const DEMO_LOGIN = {
	email: 'mora@awaregaming.local',
	password: PASSWORD,
};

const accounts = () =>
	Promise.all(
		PEOPLE.map(async ({ alias, ...person }, index): Promise<Account> => {
			const email = `${alias}@awaregaming.local`;
			return {
				...person,
				idUser: index + 1,
				email,
				dni: `DEMO-${alias}`,
				credits: 1000,
				role: alias === 'admin' ? 'ADMIN' : 'USER',
				secret: await secretOf(email, PASSWORD),
			};
		}),
	);

interface SeedPost {
	author: number;
	daysAgo: number;
	category: PostCategory;
	title: string;
	text: string;
	likes: number[];
	replies: [author: number, text: string][];
}

const POSTS: SeedPost[] = [
	{
		author: TEAM,
		daysAgo: 1,
		category: 'RESPONSIBLE_PLAY',
		title: 'Cómo funcionan tus límites',
		text: 'Podés fijar cuánto perder por día, cuánto apostar por jugada y cuántos minutos seguidos jugar. Bajar un límite vale en el momento. Subirlo espera 24 horas: así la decisión la tomás en frío y no en medio de una racha.',
		likes: [MORA, TEO, IRINA, BRUNO],
		replies: [
			[TEO, 'Lo de las 24 horas me parece lo mejor pensado de la app.'],
			[IRINA, '¿Se puede bajar un límite y dejar los otros igual?'],
			[TEAM, 'Sí, cada uno se cambia por separado.'],
		],
	},
	{
		author: IRINA,
		daysAgo: 3,
		category: 'GAMES',
		title: 'Por qué la ruleta siempre gana a la larga',
		text: 'La ruleta europea tiene 37 números, pero acertar uno paga como si hubiera 36. Ese número de diferencia, el 0, es toda la ventaja: de cada 100 créditos apostados vuelven, en promedio, 97,3. No hay forma de repartir las apuestas que lo cambie, porque todas tienen la misma desventaja.',
		likes: [MORA, BRUNO],
		replies: [
			[BRUNO, 'En la americana es peor: suma el doble cero y vuelven 94,7.'],
			[MORA, 'Nunca lo había visto explicado en una sola cuenta.'],
		],
	},
	{
		author: TEO,
		daysAgo: 6,
		category: 'RESPONSIBLE_PLAY',
		title: '«Ya tiene que salir»: la falacia del apostador',
		text: 'Si salió negro seis veces, ¿conviene ir al otro color? No. La ruleta no tiene memoria: cada tiro tiene las mismas probabilidades que el anterior. Creer que algo «está por salir» es una de las razones más comunes para apostar de más.',
		likes: [MORA, IRINA, TEAM],
		replies: [
			[
				MORA,
				'Me gusta que la app muestre la probabilidad antes de apostar. Ayuda a no caer en esto.',
			],
		],
	},
	{
		author: MORA,
		daysAgo: 9,
		category: 'WELLBEING',
		title: 'Ideas para el descanso de 15 minutos',
		text: 'Cuando se termina el tiempo de juego, la app pide un descanso. Algunas ideas: salir a caminar una cuadra, poner agua para el mate, contestar ese mensaje pendiente o escuchar tres canciones enteras.',
		likes: [TEO, IRINA],
		replies: [
			[IRINA, 'Sumo: estirar la espalda lejos de la pantalla.'],
			[BRUNO, 'Tres canciones enteras es una gran medida.'],
		],
	},
	{
		author: BRUNO,
		daysAgo: 13,
		category: 'GAMES',
		title: 'Dados: el 7 sale más, pero paga menos',
		text: 'Con dos dados hay 36 combinaciones y seis suman 7, así que es la suma más probable. Justo por eso acá paga ×5, mientras que el 2 y el 12, con una sola combinación cada uno, pagan ×35. Más chances no es más ganancia.',
		likes: [TEO],
		replies: [
			[
				TEO,
				'Hice la cuenta con el 7: de cada 100 vuelven 83. Es la peor de la mesa.',
			],
		],
	},
	{
		author: TEAM,
		daysAgo: 18,
		category: 'WELLBEING',
		title: 'Señales para tomarse una pausa',
		text: 'Jugar para recuperar lo perdido, esconder cuánto se juega o descuidar el sueño son buenas razones para parar. Desde el panel podés tomarte una pausa de 1, 7 o 30 días, y no se puede cancelar. Si el juego con dinero te preocupa, a vos o a alguien cercano, hablarlo con una persona de confianza o un profesional es un buen primer paso.',
		likes: [MORA, TEO, IRINA, BRUNO],
		replies: [],
	},
	{
		author: IRINA,
		daysAgo: 24,
		category: 'COMMUNITY',
		title: 'Presentate acá',
		text: 'Este espacio es para conocernos. Contá qué juego probaste primero y qué te sorprendió de las probabilidades.',
		likes: [BRUNO],
		replies: [
			[
				MORA,
				'Spin Wise. Me sorprendió que todas las apuestas tuvieran la misma desventaja.',
			],
			[BRUNO, 'Dice Aware, y todavía no puedo creer lo del 7.'],
		],
	},
];

/** Azar que siempre da lo mismo, para que la demo empiece igual para todos (mulberry32). */
function repeatable(seed: number) {
	return (below: number) => {
		seed = (seed + 0x6d2b79f5) | 0;
		let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((((mixed ^ (mixed >>> 14)) >>> 0) * below) / 2 ** 32) | 0;
	};
}

const FAVORITES: RouletteBetType[] = ['COLOR', 'EVEN', 'FIRST_DOZEN', 'NUMBER'];

function anySpin(draw: (below: number) => number): Spin {
	const game = draw(4);
	if (game === 0)
		return rollDice(
			{ betType: 'TOTAL', betDice1: 2 + draw(11) },
			1 + draw(6),
			1 + draw(6),
		);
	if (game === 1) return spinSlot(draw(10), draw(10), draw(10)).spin;
	return spinRoulette(FAVORITES[draw(4)], draw(37), draw(37));
}

/** Un mes de jugadas de Mora. Con esta semilla, el resultado queda cerca del esperado. */
function monthOfPlays(now: number) {
	const draw = repeatable(1661);
	const plays: Omit<Play, 'id'>[] = [];
	for (let day = 29; day >= 1; day--) {
		if (draw(4) === 0) continue;
		let playedAt = now - day * DAY;
		for (let left = 5 + draw(8); left > 0; left--) {
			const { game, bet, outcome, multiplier, returnRate } = anySpin(draw);
			const amount = 5 * (1 + draw(3));
			plays.push({
				userId: MORA,
				game,
				bet,
				outcome,
				amount,
				payout: amount * multiplier,
				expectedPayout: amount * returnRate,
				playedAt,
			});
			playedAt += (60 + draw(120)) * 1000;
		}
	}
	return plays;
}

export async function initialState(now: number): Promise<State> {
	let lastId = PEOPLE.length;
	const nextId = () => ++lastId;
	return {
		version: 1,
		users: await accounts(),
		posts: POSTS.map(
			({ author, daysAgo, category, title, text, likes, replies }, index) => {
				const createdAt = now - daysAgo * DAY;
				return {
					// Con números fijos, el sitio puede publicar una página por tema
					id: index + 1,
					title,
					description: text,
					category,
					userId: author,
					createdAt,
					edited: false,
					likes,
					comments: replies.map(([userId, comment], order) => ({
						id: nextId(),
						comment,
						userId,
						createdAt: createdAt + (2 * order + 1) * HOUR,
						edited: false,
					})),
				} satisfies StoredPost;
			},
		),
		plays: monthOfPlays(now).map(play => ({ ...play, id: nextId() })),
		limits: {},
		creditedOn: dayOf(now),
		// Al final: los números de arriba ya están contados
		lastId,
	};
}
