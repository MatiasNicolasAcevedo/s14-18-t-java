import type { Comment, Post, PostDraft } from '@/types/forum';
import type {
	DiceBet,
	LimitName,
	PlayRecord,
	RouletteBet,
	StatsDays,
} from '@/types/play';
import type { Registration } from '@/types/session';
import type { User, UserUpdate } from '@/types/user';
import {
	numberColor,
	ODDS,
	rollDice,
	ROULETTE_BETS,
	spinRoulette,
	spinSlot,
	STOPS,
} from './games';
import {
	changeLimits,
	describeLimits,
	describeStats,
	settle,
	takeBreak,
} from './play';
import {
	badRequest,
	type Body,
	check,
	conflict,
	integer,
	notFound,
	oneOf,
	optional,
	Problem,
	text,
} from './problem';
import {
	type Account,
	dayOf,
	readState,
	saveState,
	secretOf,
	startOfDay,
	type State,
	type StoredComment,
	type StoredPost,
} from './state';

/**
 * API simulada de la demo online: responde en el navegador lo mismo que el back, sin enviar nada.
 * Cubre lo que usa la app. Copia las reglas que se notan al usarla; no es seguridad.
 * Contrato con la API real: e2e/tests/contract.spec.ts.
 */

interface Context {
	state: State;
	now: number;
	/** Un entero al azar entre 0 y `below` - 1. */
	draw: (below: number) => number;
	params: number[];
	query: URLSearchParams;
	body: Body;
	user: Account;
}

interface Answer {
	status: number;
	body?: unknown;
}

type Route = [
	method: string,
	path: RegExp,
	handle: (context: Context) => Answer | Promise<Answer>,
];

const ok = (body: unknown): Answer => ({ status: 200, body });
const created = (body: unknown): Answer => ({ status: 201, body });
const done: Answer = { status: 204 };

// ---------- Cuentas

const tokenOf = ({ idUser }: User) => `demo-${idUser}`;

const toUser = ({
	idUser,
	firstName,
	lastName,
	email,
	dni,
	age,
	credits,
	role,
}: Account): User => ({
	idUser,
	firstName,
	lastName,
	email,
	dni,
	age,
	credits,
	role,
});

const newPassword = (value: unknown) =>
	typeof value === 'string' &&
	/\S/.test(value) &&
	value.length >= 8 &&
	new TextEncoder().encode(value).length <= 72
		? undefined
		: 'Usá entre 8 y 72 caracteres (las letras con tilde y la ñ cuentan doble)';

const email = (value: unknown) =>
	text('Ingresá tu email', 120)(value) ??
	(/^[^\s@.,]+(\.[^\s@.,]+)*@[^\s@.,]+(\.[^\s@.,]+)*$/.test(value as string)
		? undefined
		: 'Ingresá un email válido');

const isDniTaken = ({ users }: State, dni: string) =>
	users.some(user => user.dni === dni);

async function login({ state, body }: Context) {
	check(body, {
		email: text('Ingresá tu email'),
		password: text('Ingresá tu contraseña'),
	});
	const { email, password } = body as { email: string; password: string };
	const user = state.users.find(user => user.email === email.trim());
	if (!user || user.secret !== (await secretOf(user.email, password)))
		throw new Problem(
			401,
			'BAD_CREDENTIALS',
			'El email o la contraseña no son correctos',
		);
	return ok({
		data: { token: tokenOf(user) },
		message: 'Welcome to AwareGaming',
	});
}

async function register({ state, body }: Context) {
	check(body, {
		firstName: text('Ingresá tu nombre', 60),
		lastName: text('Ingresá tu apellido', 60),
		email,
		password: value =>
			value === undefined ? 'Ingresá una contraseña' : newPassword(value),
		dni: text('Ingresá tu DNI', 20),
		age: integer(-Infinity, 120, 'Revisá tu edad', 'Ingresá tu edad'),
	});
	const wanted = body as unknown as Registration;
	if (wanted.age < 18)
		throw new Problem(
			400,
			'UNDERAGE',
			'Eres menor de edad, no puedes ingresar',
		);
	const address = wanted.email.trim();
	const dni = wanted.dni.trim();
	if (state.users.some(user => user.email === address))
		throw conflict('EMAIL_TAKEN', 'Ya existe un usuario con ese email');
	if (isDniTaken(state, dni))
		throw conflict('DNI_TAKEN', 'Ya existe un usuario con ese dni');
	const user: Account = {
		idUser: ++state.lastId,
		firstName: wanted.firstName.trim(),
		lastName: wanted.lastName.trim(),
		email: address,
		dni,
		age: wanted.age,
		credits: 1000,
		role: 'USER',
		secret: await secretOf(address, wanted.password),
	};
	state.users.push(user);
	return ok({
		data: { token: tokenOf(user) },
		message: 'Successful registration',
	});
}

async function updateUser({ state, user, params, body }: Context) {
	if (params[0] !== user.idUser)
		throw new Problem(403, 'FORBIDDEN', 'No tenés permiso para hacer esto');
	check(body, {
		firstName: optional(text('Ingresá tu nombre', 60)),
		lastName: optional(text('Ingresá tu apellido', 60)),
		dni: optional(text('Ingresá tu DNI', 20)),
		password: optional(newPassword),
	});
	const changes = body as UserUpdate;
	const dni = changes.dni?.trim();
	if (dni && dni !== user.dni && isDniTaken(state, dni))
		throw conflict('DNI_TAKEN', 'Ya existe un usuario con ese dni');
	if (changes.password) {
		const current = await secretOf(user.email, changes.currentPassword ?? '');
		if (current !== user.secret)
			throw badRequest('La contraseña actual no es correcta');
		user.secret = await secretOf(user.email, changes.password);
	}
	user.firstName = changes.firstName?.trim() ?? user.firstName;
	user.lastName = changes.lastName?.trim() ?? user.lastName;
	user.dni = dni ?? user.dni;
	return ok({ message: 'User updated successfully', data: toUser(user) });
}

/** 100 créditos por cada medianoche que pasó desde la última visita. */
function giveDailyCredits(state: State, now: number) {
	const today = dayOf(now);
	const days = Math.round(
		(startOfDay(today) - startOfDay(state.creditedOn)) / 86_400_000,
	);
	if (days <= 0) return;
	for (const user of state.users) user.credits += 100 * days;
	state.creditedOn = today;
}

// ---------- Jugar

const amount = integer(
	1,
	Infinity,
	'Apostá al menos 1 crédito',
	'Elegí cuánto apostar',
);

function playRoulette({ state, now, draw, body, user }: Context) {
	const { betTypeRoulette, betAmount, betNumber } =
		body as unknown as RouletteBet;
	if (betTypeRoulette && !ROULETTE_BETS.includes(betTypeRoulette))
		throw badRequest();
	const number = integer(0, 36, 'Elegí un número del 0 al 36');
	check(body, {
		betTypeRoulette: value => (value ? undefined : 'Elegí el tipo de apuesta'),
		betAmount: amount,
		betNumber: betTypeRoulette === 'NUMBER' ? number : optional(number),
	});
	const winningNumber = draw(37);
	return ok({
		...settle(
			state,
			user,
			betAmount,
			spinRoulette(betTypeRoulette, betNumber, winningNumber),
			now,
		),
		winningNumber,
		numberColor: numberColor(winningNumber),
	});
}

function playDice({ state, now, draw, body, user }: Context) {
	const bet = body as unknown as DiceBet;
	const WRONG =
		'Elegí una suma del 2 al 12, o un valor del 1 al 6 para cada dado';
	const isTotal = bet.betType === 'TOTAL';
	check(body, {
		betType: oneOf(['TOTAL', 'INDIVIDUAL'], 'Elegí el tipo de apuesta'),
		betAmount: amount,
		betDice1: isTotal ? integer(2, 12, WRONG) : integer(1, 6, WRONG),
		betDice2: isTotal ? () => undefined : integer(1, 6, WRONG),
	});
	const dice1 = draw(6) + 1;
	const dice2 = draw(6) + 1;
	return ok({
		...settle(state, user, bet.betAmount, rollDice(bet, dice1, dice2), now),
		dice1,
		dice2,
		totalDice: dice1 + dice2,
	});
}

function playSlot({ state, now, draw, body, user }: Context) {
	check(body, { betAmount: amount });
	const { spin, reels } = spinSlot(draw(STOPS), draw(STOPS), draw(STOPS));
	return ok({
		...settle(state, user, body.betAmount as number, spin, now),
		reels,
	});
}

function pageOf<Item>(all: Item[], query: URLSearchParams, size: number) {
	const page = Number(query.get('page') ?? 0);
	if (!Number.isInteger(page) || page < 0 || page > 10_000) throw badRequest();
	return {
		items: all.slice(page * size, (page + 1) * size),
		page,
		totalPages: Math.ceil(all.length / size),
	};
}

function history({ state, user, query }: Context) {
	const mine = state.plays
		.filter(({ userId }) => userId === user.idUser)
		.sort((a, b) => b.playedAt - a.playedAt || b.id - a.id);
	const { items, ...rest } = pageOf(mine, query, 20);
	return ok({
		plays: items.map(
			({ id, game, bet, outcome, amount, payout, playedAt }): PlayRecord => ({
				id,
				game,
				bet,
				outcome,
				amount,
				payout,
				playedAt: new Date(playedAt).toISOString(),
			}),
		),
		...rest,
	});
}

function stats({ state, user, now, query }: Context) {
	const days = Number(query.get('days') ?? 7);
	if (days !== 7 && days !== 30) throw badRequest('Elegí 7 o 30 días');
	return ok(describeStats(state, user.idUser, days as StatsDays, now));
}

function limits({ state, user, now }: Context) {
	return ok(describeLimits(state, user.idUser, now));
}

function editLimits(context: Context) {
	const { state, user, now, body } = context;
	const between = (min: number, max: number, unit: string) =>
		optional(integer(min, max, `Elegí entre ${min} y ${max} ${unit}`));
	check(body, {
		dailyLoss: between(10, 1000, 'créditos'),
		maxBet: between(1, 100, 'créditos'),
		sessionMinutes: between(5, 120, 'minutos'),
	} satisfies Record<LimitName, unknown>);
	changeLimits(state, user.idUser, body, now);
	return limits(context);
}

function startBreak(context: Context) {
	const { state, user, now, body } = context;
	check(body, {
		days: value => (value === undefined ? 'Elegí cuántos días' : undefined),
	});
	check(
		{ lengthValid: body.days },
		{ lengthValid: oneOf([1, 7, 30], 'Elegí 1, 7 o 30 días') },
	);
	takeBreak(state, user.idUser, body.days as number, now);
	return limits(context);
}

// ---------- Foro

const authorOf = ({ users }: State, id: number) => {
	const { firstName, lastName } = users.find(user => user.idUser === id)!;
	return { id, name: `${firstName} ${lastName}` };
};

const toPost = (state: State, post: StoredPost, viewer: Account): Post => ({
	id: post.id,
	title: post.title,
	description: post.description,
	category: post.category,
	author: authorOf(state, post.userId),
	createdAt: new Date(post.createdAt).toISOString(),
	edited: post.edited,
	comments: post.comments.length,
	likes: post.likes.length,
	liked: post.likes.includes(viewer.idUser),
});

const toComment = (state: State, stored: StoredComment): Comment => ({
	id: stored.id,
	comment: stored.comment,
	author: authorOf(state, stored.userId),
	createdAt: new Date(stored.createdAt).toISOString(),
	edited: stored.edited,
});

function findPost({ state, params }: Context) {
	const post = state.posts.find(({ id }) => id === params[0]);
	if (!post) throw notFound('No encontramos esa publicación');
	return post;
}

function findComment({ state, params }: Context) {
	for (const { comments } of state.posts) {
		const comment = comments.find(({ id }) => id === params[0]);
		if (comment) return { comment, comments };
	}
	throw notFound('No encontramos ese comentario');
}

/** Cada persona cambia lo suyo. El equipo puede borrar lo ajeno, pero no editarlo. */
function requireOwner(ownerId: number, user: Account, adminToo = false) {
	if (ownerId !== user.idUser && !(adminToo && user.role === 'ADMIN'))
		throw new Problem(403, 'FORBIDDEN', 'No tenés permiso para hacer esto');
}

const CATEGORIES = ['RESPONSIBLE_PLAY', 'WELLBEING', 'GAMES', 'COMMUNITY'];

function checkDraft(body: Body): PostDraft {
	check(body, {
		title: text('Escribí un título', 120),
		description: text('Escribí el texto', 1000),
		category: oneOf(CATEGORIES, 'Elegí una categoría'),
	});
	const { title, description, category } = body as unknown as PostDraft;
	return { title: title.trim(), description: description.trim(), category };
}

function checkComment(body: Body) {
	check(body, { comment: text('Escribí un comentario', 500) });
	return (body.comment as string).trim();
}

function listPosts({ state, query, user }: Context) {
	const category = query.get('category');
	if (category && !CATEGORIES.includes(category)) throw badRequest();
	const found = state.posts
		.filter(post => !category || post.category === category)
		.sort((a, b) => b.createdAt - a.createdAt || b.id - a.id);
	const { items, ...rest } = pageOf(found, query, 10);
	return ok({ posts: items.map(post => toPost(state, post, user)), ...rest });
}

function addPost({ state, user, now, body }: Context) {
	const post: StoredPost = {
		...checkDraft(body),
		id: ++state.lastId,
		userId: user.idUser,
		createdAt: now,
		edited: false,
		likes: [],
		comments: [],
	};
	state.posts.push(post);
	return created(toPost(state, post, user));
}

function editPost(context: Context) {
	const { state, user, body } = context;
	const draft = checkDraft(body);
	const post = findPost(context);
	requireOwner(post.userId, user);
	Object.assign(post, draft, { edited: true });
	return ok(toPost(state, post, user));
}

function deletePost(context: Context) {
	const { state, user } = context;
	const post = findPost(context);
	requireOwner(post.userId, user, true);
	state.posts = state.posts.filter(other => other !== post);
	return done;
}

const setLike = (liked: boolean) => (context: Context) => {
	const { idUser } = context.user;
	const post = findPost(context);
	post.likes = post.likes.filter(id => id !== idUser);
	if (liked) post.likes.push(idUser);
	return done;
};

function addComment(context: Context) {
	const { state, user, now, body } = context;
	const comment: StoredComment = {
		id: state.lastId + 1,
		comment: checkComment(body),
		userId: user.idUser,
		createdAt: now,
		edited: false,
	};
	findPost(context).comments.push(comment);
	state.lastId = comment.id;
	return created(toComment(state, comment));
}

function editComment(context: Context) {
	const text = checkComment(context.body);
	const { comment } = findComment(context);
	requireOwner(comment.userId, context.user);
	Object.assign(comment, { comment: text, edited: true });
	return ok(toComment(context.state, comment));
}

function deleteComment(context: Context) {
	const { comment, comments } = findComment(context);
	requireOwner(comment.userId, context.user, true);
	comments.splice(comments.indexOf(comment), 1);
	return done;
}

function askSupport({ body }: Context) {
	check(body, {
		subject: text('Escribí un asunto', 120),
		description: text('Escribí tu mensaje', 2000),
	});
	return done;
}

// ---------- Rutas

const PUBLIC: Route[] = [
	['POST', /^\/auth\/login$/, login],
	['POST', /^\/auth\/register$/, register],
];

const ROUTES: Route[] = [
	['GET', /^\/user$/, ({ user }) => ok(toUser(user))],
	['PUT', /^\/user\/(\d+)$/, updateUser],
	['GET', /^\/game\/odds$/, () => ok(ODDS)],
	['POST', /^\/game\/play-roulette$/, playRoulette],
	['POST', /^\/game\/play-dice$/, playDice],
	['POST', /^\/game\/play-slot$/, playSlot],
	['GET', /^\/plays$/, history],
	['GET', /^\/stats$/, stats],
	['GET', /^\/limits$/, limits],
	['PUT', /^\/limits$/, editLimits],
	['POST', /^\/limits\/break$/, startBreak],
	['GET', /^\/posts$/, listPosts],
	['POST', /^\/posts$/, addPost],
	[
		'GET',
		/^\/posts\/(\d+)$/,
		context => ok(toPost(context.state, findPost(context), context.user)),
	],
	['PUT', /^\/posts\/(\d+)$/, editPost],
	['DELETE', /^\/posts\/(\d+)$/, deletePost],
	['PUT', /^\/posts\/(\d+)\/like$/, setLike(true)],
	['DELETE', /^\/posts\/(\d+)\/like$/, setLike(false)],
	[
		'GET',
		/^\/posts\/(\d+)\/comments$/,
		context =>
			ok(
				findPost(context).comments.map(comment =>
					toComment(context.state, comment),
				),
			),
	],
	['POST', /^\/posts\/(\d+)\/comments$/, addComment],
	['PUT', /^\/comments\/(\d+)$/, editComment],
	['DELETE', /^\/comments\/(\d+)$/, deleteComment],
	['POST', /^\/support$/, askSupport],
];

const readBody = (content: string): Body => {
	try {
		return content ? JSON.parse(content) : {};
	} catch {
		throw badRequest();
	}
};

interface Options {
	now?: () => number;
	/** Como `Math.random`. */
	random?: () => number;
}

/** Responde un pedido. `path` empieza después de `/v1/api`. */
export async function answer(
	request: Request,
	path: string,
	{ now = Date.now, random = Math.random }: Options = {},
): Promise<Answer> {
	const at = now();
	const state = await readState(at);
	giveDailyCredits(state, at);
	const token = request.headers.get('Authorization')?.replace('Bearer ', '');
	const user = state.users.find(user => tokenOf(user) === token);

	const find = (routes: Route[]) =>
		routes.find(
			([method, pattern]) => method === request.method && pattern.test(path),
		);
	try {
		const open = find(PUBLIC);
		if (!open && !user)
			throw new Problem(401, 'UNAUTHENTICATED', 'Iniciá sesión para continuar');
		const route = open ?? find(ROUTES);
		if (!route) throw notFound('No existe');
		const [, pattern, handle] = route;
		const result = await handle({
			state,
			now: at,
			draw: below => Math.floor(random() * below),
			params: pattern.exec(path)!.slice(1).map(Number),
			query: new URL(request.url).searchParams,
			body: readBody(await request.text()),
			// Las rutas públicas no lo miran
			user: user!,
		});
		saveState(state);
		return result;
	} catch (error) {
		if (!(error instanceof Problem)) throw error;
		const { status, code, message, extra } = error;
		return { status, body: { status, code, detail: message, ...extra } };
	}
}

/** Desde acá, los pedidos a la API los responde el navegador. Un pedido espera al anterior, como con la fila bloqueada. */
export function installDemoApi(apiUrl: string) {
	const base = new URL(`${apiUrl}/api`, window.location.href).href;
	const realFetch = window.fetch.bind(window);
	let queue: Promise<unknown> = Promise.resolve();

	window.fetch = (input, init) => {
		const request = new Request(input, init);
		if (!request.url.startsWith(base)) return realFetch(request);
		const path = new URL(request.url).pathname.slice(
			new URL(base).pathname.length,
		);
		const response = queue.then(async () => {
			const { status, body } = await answer(request, path);
			return new Response(body === undefined ? null : JSON.stringify(body), {
				status,
				headers: {
					'Content-Type':
						status < 400 ? 'application/json' : 'application/problem+json',
				},
			});
		});
		queue = response.catch(() => {});
		return response;
	};
}
