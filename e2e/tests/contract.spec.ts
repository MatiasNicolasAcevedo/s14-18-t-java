import { readFileSync } from 'node:fs';
import { expect, newPerson, PASSWORD, test } from './support';

/**
 * Lo que la app espera de la API. Corre contra la real y contra la simulada de la demo:
 * si una regla cambia en un lado solo, falla acá.
 */
test.use({ rejections: true });
test.beforeEach(({}, { project }) => {
	test.skip(project.name === 'mobile', 'La API no depende del ancho');
});

const problem = (status: number, code: string, detail: string, extra = {}) => ({
	status,
	body: expect.objectContaining({ status, code, detail, ...extra }),
});
const invalid = (errors: object) =>
	problem(400, 'INVALID_REQUEST', 'Revisá los datos enviados', { errors });
const forbidden = problem(403, 'FORBIDDEN', 'No tenés permiso para hacer esto');
const INSTANT = expect.stringMatching(/^\d{4}-\d\d-\d\dT[\d:.]+Z$/);
const done = { status: 204, body: undefined };

test('cuentas: registro, ingreso y sesión', async ({ api }) => {
	const wanted = newPerson('Ana');
	const register = (changes: object = {}) =>
		api('POST', '/auth/register', { body: { ...wanted, age: 30, ...changes } });

	expect(await register({ age: 17 })).toEqual(
		problem(400, 'UNDERAGE', 'Eres menor de edad, no puedes ingresar'),
	);
	expect(
		await register({
			firstName: ' ',
			email: 'nada',
			password: 'corta',
			dni: '1'.repeat(21),
			age: null,
		}),
	).toEqual(
		invalid({
			firstName: 'Ingresá tu nombre',
			email: 'Ingresá un email válido',
			password:
				'Usá entre 8 y 72 caracteres (las letras con tilde y la ñ cuentan doble)',
			dni: 'Usá hasta 20 caracteres',
			age: 'Ingresá tu edad',
		}),
	);
	for (const email of ['a@b.', 'a..b@x.com', 'a,b@x.com'])
		expect(await register({ email })).toEqual(
			invalid({ email: 'Ingresá un email válido' }),
		);
	const registered = await register({ firstName: '  Ana ' });
	expect(registered.status).toBe(200);
	expect(await register()).toEqual(
		problem(409, 'EMAIL_TAKEN', 'Ya existe un usuario con ese email'),
	);
	expect(await register({ email: `otra-${wanted.email}` })).toEqual(
		problem(409, 'DNI_TAKEN', 'Ya existe un usuario con ese dni'),
	);

	const login = (email: string, password: string) =>
		api('POST', '/auth/login', { body: { email, password } });
	const wrong = problem(
		401,
		'BAD_CREDENTIALS',
		'El email o la contraseña no son correctos',
	);
	expect(await login(wanted.email, 'Equivocada1')).toEqual(wrong);
	expect(await login('nadie@awaregaming.local', PASSWORD)).toEqual(wrong);
	expect(await login('', '')).toEqual(
		invalid({
			email: 'Ingresá tu email',
			password: 'Ingresá tu contraseña',
		}),
	);
	const { status, body } = await login(` ${wanted.email} `, PASSWORD);
	expect(status).toBe(200);

	const { password, ...data } = wanted;
	expect(password).toBe(PASSWORD);
	expect(await api('GET', '/user', { token: body.data.token })).toEqual({
		status: 200,
		body: {
			...data,
			idUser: expect.any(Number),
			age: 30,
			credits: 1000,
			role: 'USER',
		},
	});
	const noSession = problem(
		401,
		'UNAUTHENTICATED',
		'Iniciá sesión para continuar',
	);
	expect(await api('GET', '/user')).toEqual(noSession);
	expect(await api('GET', '/limits', { token: 'inventado' })).toEqual(
		noSession,
	);
});

test('perfil: cambia lo propio, y la contraseña pide la actual', async ({
	api,
	register,
}) => {
	const { token, email } = await register();
	const other = await register();
	const idOf = async (token: string) =>
		(await api('GET', '/user', { token })).body.idUser;
	const id = await idOf(token);
	const change = (body: object) => api('PUT', `/user/${id}`, { token, body });

	const { status, body } = await change({ firstName: ' Anita ' });
	expect(status).toBe(200);
	expect(body.data).toMatchObject({ firstName: 'Anita', lastName: 'Prueba' });
	expect(await change({ lastName: ' ' })).toEqual(
		invalid({ lastName: 'Ingresá tu apellido' }),
	);
	const taken = (await api('GET', '/user', { token: other.token })).body.dni;
	expect(await change({ dni: taken })).toEqual(
		problem(409, 'DNI_TAKEN', 'Ya existe un usuario con ese dni'),
	);
	expect(
		await change({ password: 'Nueva12345', currentPassword: 'no es' }),
	).toEqual(
		problem(400, 'INVALID_REQUEST', 'La contraseña actual no es correcta'),
	);
	expect(
		(await change({ password: 'Nueva12345', currentPassword: PASSWORD }))
			.status,
	).toBe(200);
	const login = await api('POST', '/auth/login', {
		body: { email, password: 'Nueva12345' },
	});
	expect(login.status).toBe(200);
	expect(
		await api('PUT', `/user/${await idOf(other.token)}`, {
			token,
			body: { firstName: 'X' },
		}),
	).toEqual(forbidden);
});

test('probabilidades: las mismas cuentas', async ({ api, register }) => {
	const { token } = await register();
	const { body } = await api('GET', '/game/odds', { token });
	// Copiadas de la API real
	const expected = JSON.parse(
		readFileSync(new URL('odds.json', import.meta.url), 'utf8'),
	);
	const byBet = (odds: { bet: string }[]) =>
		odds.toSorted((a, b) => a.bet.localeCompare(b.bet));
	for (const game of ['ROULETTE', 'DICE', 'SLOT'])
		expect(byBet(body[game])).toEqual(byBet(expected[game]));
});

test('jugadas: premio, saldo, historial y estadísticas cierran', async ({
	api,
	register,
}) => {
	const { token } = await register();
	const { body: odds } = await api('GET', '/game/odds', { token });
	const BETS = [
		['roulette', { betTypeRoulette: 'COLOR' }, 'ROULETTE', 'COLOR', 'COLOR'],
		[
			'roulette',
			{ betTypeRoulette: 'NUMBER', betNumber: 17 },
			'ROULETTE',
			'NUMBER',
			'NUMBER:17',
		],
		['dice', { betType: 'TOTAL', betDice1: 7 }, 'DICE', 'TOTAL:7', 'TOTAL:7'],
		[
			'dice',
			{ betType: 'INDIVIDUAL', betDice1: 3, betDice2: 4 },
			'DICE',
			'PAIR',
			'PAIR:3-4',
		],
		['slot', {}, 'SLOT', 'LINE', 'LINE'],
	] as const;

	let credits = 1000;
	let expectedNet = 0;
	const plays: object[] = [];
	for (const [path, bet, game, name, stored] of BETS) {
		const { status, body } = await api('POST', `/game/play-${path}`, {
			token,
			body: { ...bet, betAmount: 10 },
		});
		expect(status).toBe(200);
		const { winChance, prizes, returnRate } = odds[game].find(
			(odds: { bet: string }) => odds.bet === name,
		);
		expect(winChance).toBeGreaterThan(0);
		const payouts = prizes.map(
			({ multiplier }: { multiplier: number }) => multiplier * 10,
		);
		expect([0, ...payouts]).toContain(body.winningAmount);
		expect(body.result).toBe(body.winningAmount > 0 ? 'WIN' : 'LOSE');
		credits += body.winningAmount - 10;
		expect(body.newCredit).toBe(credits);
		expectedNet += 10 * returnRate - 10;

		let outcome = '';
		if (path === 'roulette') {
			outcome = String(body.winningNumber);
			expect(['COLOR', 'WHITE']).toContain(body.numberColor);
			if (name === 'COLOR')
				expect(body.result === 'WIN').toBe(body.numberColor === 'COLOR');
			else expect(body.result === 'WIN').toBe(body.winningNumber === 17);
		} else if (path === 'dice') {
			outcome = `${body.dice1}-${body.dice2}`;
			expect(body.totalDice).toBe(body.dice1 + body.dice2);
			if (name === 'TOTAL:7')
				expect(body.result === 'WIN').toBe(body.totalDice === 7);
			else expect(body.result === 'WIN').toBe(outcome === '3-4');
		} else {
			outcome = body.reels.join('-');
			expect(body.result === 'WIN').toBe(new Set(body.reels).size === 1);
		}
		plays.unshift({
			id: expect.any(Number),
			game,
			bet: stored,
			outcome,
			amount: 10,
			payout: body.winningAmount,
			playedAt: INSTANT,
		});
	}

	expect(await api('GET', '/plays?page=0', { token })).toEqual({
		status: 200,
		body: { plays, page: 0, totalPages: 1 },
	});
	expect((await api('GET', '/plays?page=5', { token })).body).toEqual({
		plays: [],
		page: 5,
		totalPages: 1,
	});
	const { body: limits } = await api('GET', '/limits', { token });
	expect(limits).toEqual({
		dailyLoss: { value: 200, next: null, nextAt: null },
		maxBet: { value: 50, next: null, nextAt: null },
		sessionMinutes: { value: 30, next: null, nextAt: null },
		lostToday: 1000 - credits,
		sessionPlayed: 0,
		restUntil: null,
		breakUntil: null,
	});

	for (const days of [7, 30]) {
		const { body: stats } = await api('GET', `/stats?days=${days}`, { token });
		const total = {
			minutes: 1,
			plays: 5,
			wagered: 50,
			paid: credits - 1000 + 50,
			net: credits - 1000,
			expectedNet: Math.round(expectedNet * 10) / 10,
		};
		expect(stats.total).toEqual(total);
		expect(stats.days).toHaveLength(days);
		expect(stats.days.at(-1)).toEqual({
			date: new Date().toLocaleDateString('en-CA', {
				timeZone: 'America/Argentina/Buenos_Aires',
			}),
			totals: total,
		});
		expect(stats.days[0].totals).toEqual({
			minutes: 0,
			plays: 0,
			wagered: 0,
			paid: 0,
			net: 0,
			expectedNet: 0,
		});
		expect(
			stats.games.map(({ game, totals }: any) => [game, totals.plays]),
		).toEqual([
			['ROULETTE', 2],
			['DICE', 2],
			['SLOT', 1],
		]);
	}
	expect(await api('GET', '/stats?days=8', { token })).toEqual(
		problem(400, 'INVALID_REQUEST', 'Elegí 7 o 30 días'),
	);
});

test('apuestas que no valen', async ({ api, register }) => {
	const { token } = await register();
	const play = (game: string, body: object) =>
		api('POST', `/game/play-${game}`, { token, body });

	expect(await play('slot', { betAmount: 0 })).toEqual(
		invalid({ betAmount: 'Apostá al menos 1 crédito' }),
	);
	expect(await play('slot', {})).toEqual(
		invalid({ betAmount: 'Elegí cuánto apostar' }),
	);
	for (const [game, body] of [
		['roulette', { betTypeRoulette: 'NUMBER', betAmount: 5 }],
		['roulette', { betTypeRoulette: 'NUMBER', betNumber: 37, betAmount: 5 }],
		['roulette', { betTypeRoulette: 'INVENTADA', betAmount: 5 }],
		['dice', { betType: 'TOTAL', betDice1: 13, betAmount: 5 }],
		['dice', { betType: 'INDIVIDUAL', betDice1: 1, betAmount: 5 }],
	] as const) {
		const { status, body: answer } = await play(game, body);
		expect([status, answer.code]).toEqual([400, 'INVALID_REQUEST']);
	}
	expect(await play('slot', { betAmount: 51 })).toEqual(
		problem(409, 'BET_ABOVE_LIMIT', 'Tu apuesta máxima es de 50 créditos'),
	);
	expect((await api('GET', '/user', { token })).body.credits).toBe(1000);
});

test('límites: bajar vale ya, subir espera y la pausa no se acorta', async ({
	api,
	register,
}) => {
	const { token } = await register();
	const change = (body: object) => api('PUT', '/limits', { token, body });
	const fixed = (value: number) => ({ value, next: null, nextAt: null });

	expect(await change({ dailyLoss: 5, maxBet: 101 })).toEqual(
		invalid({
			dailyLoss: 'Elegí entre 10 y 1000 créditos',
			maxBet: 'Elegí entre 1 y 100 créditos',
		}),
	);
	const { body: lower } = await change({ dailyLoss: 10, maxBet: 100 });
	expect(lower.dailyLoss).toEqual(fixed(10));
	expect(lower.maxBet).toEqual({ value: 50, next: 100, nextAt: INSTANT });
	const wait = Date.parse(lower.maxBet.nextAt) - Date.now();
	expect(Math.abs(wait - 24 * 60 * 60 * 1000)).toBeLessThan(60_000);
	// Pedir el valor actual cancela el cambio en espera
	expect((await change({ maxBet: 50 })).body.maxBet).toEqual(fixed(50));

	expect(
		await api('POST', '/game/play-slot', { token, body: { betAmount: 11 } }),
	).toEqual(
		problem(
			409,
			'DAILY_LOSS_LIMIT',
			'Hoy podés arriesgar hasta 10 créditos más',
			{ availableAt: expect.stringMatching(/T03:00:00(\.000)?Z$/) },
		),
	);

	const pause = (days: unknown) =>
		api('POST', '/limits/break', { token, body: { days } });
	expect(await pause(2)).toEqual(
		invalid({ lengthValid: 'Elegí 1, 7 o 30 días' }),
	);
	const { body: paused } = await pause(7);
	expect(paused.breakUntil).toEqual(INSTANT);
	expect(await pause(1)).toEqual(
		problem(409, 'ON_BREAK', 'Ya tenés una pausa más larga', {
			availableAt: INSTANT,
		}),
	);
	expect((await pause(30)).status).toBe(200);
	expect(
		await api('POST', '/game/play-slot', { token, body: { betAmount: 1 } }),
	).toEqual(
		problem(409, 'ON_BREAK', 'Estás en una pausa', { availableAt: INSTANT }),
	);
});

test('foro: temas, me gusta, comentarios y permisos', async ({
	api,
	register,
}) => {
	const { token } = await register('Ana');
	const other = await register('Beto');
	const draft = { title: 'Título', description: 'Texto', category: 'GAMES' };

	expect(
		await api('POST', '/posts', {
			token,
			body: { title: ' ', description: 'x'.repeat(1001) },
		}),
	).toEqual(
		invalid({
			title: 'Escribí un título',
			description: 'Usá hasta 1000 caracteres',
			category: 'Elegí una categoría',
		}),
	);
	const { status, body: post } = await api('POST', '/posts', {
		token,
		body: { ...draft, title: ' Título ' },
	});
	expect(status).toBe(201);
	expect(post).toEqual({
		...draft,
		id: expect.any(Number),
		author: { id: expect.any(Number), name: 'Ana Prueba' },
		createdAt: INSTANT,
		edited: false,
		comments: 0,
		likes: 0,
		liked: false,
	});
	const url = `/posts/${post.id}`;
	const { body: list } = await api('GET', '/posts?category=GAMES&page=0', {
		token,
	});
	expect(Object.keys(list).toSorted()).toEqual(['page', 'posts', 'totalPages']);
	expect(list.posts).toContainEqual({ ...post, createdAt: INSTANT });

	const as = { token: other.token };
	expect(await api('PUT', url, { ...as, body: draft })).toEqual(forbidden);
	expect(await api('DELETE', url, as)).toEqual(forbidden);
	expect(await api('PUT', `${url}/like`, as)).toEqual(done);
	expect(await api('PUT', `${url}/like`, as)).toEqual(done);
	expect((await api('GET', url, as)).body).toMatchObject({
		likes: 1,
		liked: true,
	});
	expect((await api('GET', url, { token })).body.liked).toBe(false);
	expect(await api('DELETE', `${url}/like`, as)).toEqual(done);

	expect(
		await api('POST', `${url}/comments`, { ...as, body: { comment: '' } }),
	).toEqual(invalid({ comment: 'Escribí un comentario' }));
	const { status: added, body: comment } = await api(
		'POST',
		`${url}/comments`,
		{ ...as, body: { comment: ' Hola ' } },
	);
	expect(added).toBe(201);
	expect(comment).toEqual({
		id: expect.any(Number),
		comment: 'Hola',
		author: { id: expect.any(Number), name: 'Beto Prueba' },
		createdAt: INSTANT,
		edited: false,
	});
	expect(await api('GET', `${url}/comments`, { token })).toEqual({
		status: 200,
		body: [{ ...comment, createdAt: INSTANT }],
	});
	const commentUrl = `/comments/${comment.id}`;
	const change = { body: { comment: 'Chau' } };
	expect(await api('PUT', commentUrl, { token, ...change })).toEqual(forbidden);
	expect(await api('DELETE', commentUrl, { token })).toEqual(forbidden);
	expect((await api('PUT', commentUrl, { ...as, ...change })).body).toEqual({
		...comment,
		createdAt: INSTANT,
		comment: 'Chau',
		edited: true,
	});
	expect(await api('DELETE', commentUrl, as)).toEqual(done);
	expect(await api('DELETE', commentUrl, as)).toEqual(
		problem(404, 'NOT_FOUND', 'No encontramos ese comentario'),
	);

	const { body: edited } = await api('PUT', url, {
		token,
		body: { ...draft, title: 'Otro', category: 'COMMUNITY' },
	});
	expect(edited).toEqual({
		...post,
		createdAt: INSTANT,
		title: 'Otro',
		category: 'COMMUNITY',
		edited: true,
	});
	expect(await api('DELETE', url, { token })).toEqual(done);
	const gone = problem(404, 'NOT_FOUND', 'No encontramos esa publicación');
	for (const [method, path] of [
		['GET', url],
		['PUT', `${url}/like`],
		['GET', `${url}/comments`],
	])
		expect(await api(method, path, { token })).toEqual(gone);
});

test('soporte: revisa el mensaje y lo recibe', async ({ api, register }) => {
	const { token } = await register();
	const send = (body: object) => api('POST', '/support', { token, body });
	expect(await send({ subject: 'x'.repeat(121) })).toEqual(
		invalid({
			subject: 'Usá hasta 120 caracteres',
			description: 'Escribí tu mensaje',
		}),
	);
	expect(await send({ subject: 'Hola', description: 'Una consulta' })).toEqual(
		done,
	);
});
