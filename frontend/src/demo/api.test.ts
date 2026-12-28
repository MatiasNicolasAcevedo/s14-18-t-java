import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PostPage } from '@/types/forum';
import type { Limits, PlayResult, Stats } from '@/types/play';
import type { User } from '@/types/user';
import { answer, installDemoApi } from './api';
import { DEMO_LOGIN } from './seed';

/** Lo que depende del reloj o del azar. El resto lo comprueba e2e/tests/contract.spec.ts, también contra la API real. */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Las 12 en Buenos Aires
let now: number;
/** Entre 0 y 1, como Math.random: 0 saca el 0 en la ruleta (pierde color) y tres sietes en el tragamonedas. */
let luck: number;
let token: string | undefined;

beforeEach(() => {
	now = Date.parse('2026-12-28T15:00:00Z');
	luck = 0;
	token = undefined;
});

async function call<Body = unknown>(
	method: string,
	path: string,
	body?: object,
) {
	const url = new URL(`http://demo.test${path}`);
	const request = new Request(url, {
		method,
		headers: token ? { Authorization: `Bearer ${token}` } : {},
		body: body && JSON.stringify(body),
	});
	const { status, body: content } = await answer(request, url.pathname, {
		now: () => now,
		random: () => luck,
	});
	return { status, body: content as Body };
}

async function enter(path: string, body: object) {
	const { body: answer } = await call<{ data: { token: string } }>(
		'POST',
		path,
		body,
	);
	token = answer.data.token;
}

const enterAsMora = () => enter('/auth/login', DEMO_LOGIN);
const enterAsNew = () =>
	enter('/auth/register', {
		firstName: 'Ana',
		lastName: 'Prueba',
		email: 'ana@awaregaming.test',
		password: 'Demo1234!',
		dni: '30111222',
		age: 30,
	});

const credits = async () => (await call<User>('GET', '/user')).body.credits;
const limits = async () => (await call<Limits>('GET', '/limits')).body;
const lose = (betAmount: number) =>
	call<PlayResult>('POST', '/game/play-roulette', {
		betTypeRoulette: 'COLOR',
		betAmount,
	});

const rejected = (code: string, availableAt?: number) => ({
	status: 409,
	body: expect.objectContaining({
		code,
		...(availableAt && { availableAt: new Date(availableAt).toISOString() }),
	}),
});

describe('datos de ejemplo de la demo', () => {
	it('Mora empieza con un mes de jugadas cerca de lo esperable, y hoy sin jugar', async () => {
		await enterAsMora();

		const { body: month } = await call<Stats>('GET', '/stats?days=30');
		expect(month.total).toMatchObject({ net: -140, expectedNet: -112.4 });
		const { body: week } = await call<Stats>('GET', '/stats?days=7');
		expect(week.total.net).toBe(-25);
		expect(await limits()).toMatchObject({ lostToday: 0, sessionPlayed: 0 });
	});

	it('el foro tiene los siete temas, del más nuevo al más viejo', async () => {
		await enterAsMora();

		const { body } = await call<PostPage>('GET', '/posts');

		expect(body.posts.map(({ id }) => id)).toEqual([1, 2, 3, 4, 5, 6, 7]);
	});

	it('si lo guardado no se puede leer, empieza de nuevo', async () => {
		localStorage.setItem('aware-gaming-demo', '{"version":0}');

		await enterAsMora();

		expect(await credits()).toBe(1000);
	});
});

describe('reglas de la demo que dependen del tiempo', () => {
	it('suma 100 créditos por cada medianoche de Buenos Aires', async () => {
		await enterAsNew();
		now = Date.parse('2026-12-29T02:59:00Z');
		expect(await credits()).toBe(1000);
		now += MINUTE;
		expect(await credits()).toBe(1100);
		now += 3 * DAY;
		expect(await credits()).toBe(1400);
	});

	it('subir un límite rige a las 24 horas', async () => {
		await enterAsNew();
		await call('PUT', '/limits', { maxBet: 80 });
		const nextAt = now + DAY;
		expect((await limits()).maxBet).toEqual({
			value: 50,
			next: 80,
			nextAt: new Date(nextAt).toISOString(),
		});
		expect(await lose(51)).toEqual(rejected('BET_ABOVE_LIMIT'));

		now = nextAt;

		expect((await limits()).maxBet).toEqual({
			value: 80,
			next: null,
			nextAt: null,
		});
		expect((await lose(80)).status).toBe(200);
	});

	it('la pausa frena las jugadas hasta que termina', async () => {
		await enterAsNew();
		await call('POST', '/limits/break', { days: 1 });
		const until = now + DAY;
		now = until - 1;
		expect(await lose(1)).toEqual(rejected('ON_BREAK', until));

		now = until;

		expect((await limits()).breakUntil).toBeNull();
		expect((await lose(1)).status).toBe(200);
	});

	it('al llegar al tiempo de juego pide 15 minutos de descanso', async () => {
		await enterAsNew();
		await call('PUT', '/limits', { sessionMinutes: 20 });
		await lose(1);
		now += 10 * MINUTE;
		await lose(1);
		const rest = now + 15 * MINUTE;
		now += 10 * MINUTE;

		expect(await lose(1)).toEqual(rejected('SESSION_LIMIT', rest));
		expect(await limits()).toMatchObject({
			sessionPlayed: 20,
			restUntil: new Date(rest).toISOString(),
		});

		now = rest;

		expect(await limits()).toMatchObject({ sessionPlayed: 0, restUntil: null });
		expect((await lose(1)).status).toBe(200);
	});

	it('la pérdida diaria frena hasta la medianoche', async () => {
		await enterAsNew();
		await call('PUT', '/limits', { dailyLoss: 60 });
		expect((await lose(50)).body.newCredit).toBe(950);
		const midnight = Date.parse('2026-12-29T03:00:00Z');
		expect(await lose(11)).toEqual(rejected('DAILY_LOSS_LIMIT', midnight));
		await lose(10);
		expect(await lose(1)).toMatchObject({
			body: { detail: 'Llegaste a tu límite de pérdida de hoy' },
		});

		now = midnight;

		expect((await limits()).lostToday).toBe(0);
		expect((await lose(1)).status).toBe(200);
	});

	it('no se puede apostar lo que no se tiene', async () => {
		await enterAsNew();
		await call('PUT', '/limits', { maxBet: 100, dailyLoss: 1000 });
		now += DAY;
		for (let played = 0; played < 10; played++) await lose(100);
		now += DAY;
		await lose(100);
		await lose(100);

		expect(await credits()).toBe(0);
		expect(await lose(1)).toEqual(rejected('INSUFFICIENT_CREDITS'));
	});
});

describe('azar de la demo', () => {
	it('cobra lo que anuncian las probabilidades', async () => {
		await enterAsNew();

		const { body } = await call<PlayResult & { reels: string[] }>(
			'POST',
			'/game/play-slot',
			{ betAmount: 2 },
		);

		expect(new Set(body.reels).size).toBe(1);
		expect(body).toMatchObject({ result: 'WIN', winningAmount: 300 });
		expect(await credits()).toBe(1298);
	});

	it('con la suerte al máximo, los dados no se pasan de 6', async () => {
		await enterAsNew();
		luck = 1 - Number.EPSILON;

		const { body } = await call('POST', '/game/play-dice', {
			betType: 'TOTAL',
			betDice1: 12,
			betAmount: 1,
		});

		expect(body).toMatchObject({ dice1: 6, dice2: 6, result: 'WIN' });
	});
});

describe('permisos y rutas de la demo', () => {
	it('el equipo borra lo ajeno, pero no lo edita', async () => {
		await enter('/auth/login', {
			...DEMO_LOGIN,
			email: 'admin@awaregaming.local',
		});
		const draft = { title: 'X', description: 'X', category: 'GAMES' };

		expect((await call('PUT', '/posts/2', draft)).status).toBe(403);
		expect((await call('DELETE', '/posts/2')).status).toBe(204);
		expect((await call('GET', '/posts/2')).status).toBe(404);
	});

	it('una ruta que no existe da 404', async () => {
		await enterAsMora();

		expect((await call('GET', '/inventada')).status).toBe(404);
	});
});

describe('installDemoApi', () => {
	it('responde los pedidos a la API, de a uno, y deja pasar los demás', async () => {
		const real = vi
			.spyOn(window, 'fetch')
			.mockImplementation(async () => new Response('real'));
		installDemoApi('/demo-api/v1');
		const base = `${window.location.origin}/demo-api/v1/api`;
		await enterAsNew();
		const play = () =>
			fetch(`${base}/game/play-slot`, {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` },
				body: '{"betAmount":1}',
			});

		const results = await Promise.all([play(), play(), play()]);

		expect(results.map(({ status }) => status)).toEqual([200, 200, 200]);
		const { body } = await call<{ plays: unknown[] }>('GET', '/plays');
		expect(body.plays).toHaveLength(3);
		const refused = await fetch(`${base}/user`);
		expect(refused.status).toBe(401);
		expect(refused.headers.get('Content-Type')).toBe(
			'application/problem+json',
		);
		expect(real).not.toHaveBeenCalled();

		const other = await fetch(`${window.location.origin}/logo.png`);

		expect(await other.text()).toBe('real');
	});
});
