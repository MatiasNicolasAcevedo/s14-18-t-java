import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type {
	Limits,
	Odds,
	OddsByGame,
	PlayPage,
	Stats,
	Totals,
} from '@/types/play';
import type { User } from '@/types/user';

export const API = 'http://api.test/v1/api';

export const ana: User = {
	idUser: 7,
	firstName: 'Ana',
	lastName: 'Prueba',
	email: 'ana@awaregaming.test',
	dni: '30111222',
	age: 30,
	credits: 1000,
	role: 'USER',
};

/** Error con el mismo formato que la API (docs/ARCHITECTURE.md, Errores). */
export const problem = (
	status: number,
	code: string,
	detail: string,
	errors?: Record<string, string>,
) =>
	HttpResponse.json(
		{ status, code, detail, ...(errors && { errors }) },
		{ status, headers: { 'Content-Type': 'application/problem+json' } },
	);

export const limits: Limits = {
	dailyLoss: { value: 200, next: null, nextAt: null },
	maxBet: { value: 50, next: null, nextAt: null },
	sessionMinutes: { value: 30, next: null, nextAt: null },
	lostToday: 40,
	sessionPlayed: 12,
	restUntil: null,
	breakUntil: null,
};

const oneIn = (bet: string, wins: number, of: number, pays: number): Odds => ({
	bet,
	winChance: wins / of,
	returnRate: (wins * pays) / of,
	lossPer100: Math.round((1 - (wins * pays) / of) * 1000) / 10,
	prizes: [{ multiplier: pays, chance: wins / of }],
});

export const odds: OddsByGame = {
	ROULETTE: [
		oneIn('NUMBER', 1, 37, 36),
		...['COLOR', 'WHITE', 'EVEN', 'ODD', 'LOWER_NUMBERS', 'HIGH_NUMBERS'].map(
			bet => oneIn(bet, 18, 37, 2),
		),
		...[
			'FIRST_DOZEN',
			'SECOND_DOZEN',
			'THIRD_DOZEN',
			'FIRST_ROW',
			'SECOND_ROW',
			'THIRD_ROW',
		].map(bet => oneIn(bet, 12, 37, 3)),
	],
	DICE: [
		...[35, 17, 11, 8, 7, 5, 7, 8, 11, 17, 35].map((pays, index) =>
			oneIn(`TOTAL:${index + 2}`, 6 - Math.abs(5 - index), 36, pays),
		),
		oneIn('PAIR', 1, 36, 35),
	],
	SLOT: [
		{
			bet: 'LINE',
			winChance: 0.1,
			returnRate: 0.916,
			lossPer100: 8.4,
			prizes: [
				{ multiplier: 150, chance: 0.001 },
				{ multiplier: 30, chance: 0.008 },
				{ multiplier: 10, chance: 0.027 },
				{ multiplier: 4, chance: 0.064 },
			],
		},
	],
};

const totals = (net: number, plays: number): Totals => ({
	minutes: plays * 2,
	plays,
	wagered: plays * 10,
	paid: plays * 10 + net,
	net,
	expectedNet: plays * -0.3,
});

export const statsFor = (days: number): Stats => ({
	total: totals(-70, 100),
	days: Array.from({ length: days }, (_, index) => ({
		date: `2026-12-${String(index + 1).padStart(2, '0')}`,
		totals:
			index === 0
				? totals(30, 40)
				: index === 1
					? totals(-100, 60)
					: totals(0, 0),
	})),
	games: [
		{ game: 'ROULETTE', totals: totals(-70, 100) },
		{ game: 'DICE', totals: totals(0, 0) },
		{ game: 'SLOT', totals: totals(0, 0) },
	],
});

export const plays: PlayPage = { plays: [], page: 0, totalPages: 0 };

export const server = setupServer(
	http.get(`${API}/user`, () => HttpResponse.json(ana)),
	http.get(`${API}/limits`, () => HttpResponse.json(limits)),
	http.get(`${API}/stats`, ({ request }) =>
		HttpResponse.json(
			statsFor(Number(new URL(request.url).searchParams.get('days'))),
		),
	),
	http.get(`${API}/posts`, () =>
		HttpResponse.json({ posts: [], page: 0, totalPages: 0 }),
	),
	http.get(`${API}/plays`, () => HttpResponse.json(plays)),
	http.get(`${API}/game/odds`, () => HttpResponse.json(odds)),
);
