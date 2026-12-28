import type {
	GameType,
	LimitName,
	Limits,
	Stats,
	StatsDays,
	Totals,
} from '@/types/play';
import type { Spin } from './games';
import { conflict } from './problem';
import {
	type Account,
	dayOf,
	type Play,
	startOfDay,
	type State,
	type StoredLimit,
	type StoredLimits,
} from './state';

/** Límites, pausas, sesiones y estadísticas, con las reglas de docs/specs/conscious-play.md. */

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const REST = 15 * MINUTE;
const GAMES: GameType[] = ['ROULETTE', 'DICE', 'SLOT'];

const limitsOf = (state: State, userId: number): StoredLimits =>
	state.limits[userId] ?? {
		dailyLoss: { value: 200 },
		maxBet: { value: 50 },
		sessionMinutes: { value: 30 },
	};

const isWaiting = ({ nextAt }: StoredLimit, now: number) =>
	nextAt !== undefined && now < nextAt;

const valueAt = (limit: StoredLimit, now: number) =>
	limit.next !== undefined && !isWaiting(limit, now) ? limit.next : limit.value;

const describeLimit = (limit: StoredLimit, now: number) => ({
	value: valueAt(limit, now),
	next: isWaiting(limit, now) ? limit.next! : null,
	nextAt: isWaiting(limit, now) ? new Date(limit.nextAt!).toISOString() : null,
});

/** Las jugadas separadas por menos de 15 minutos. */
function sessionsOf(plays: Play[]) {
	const sessions: { start: number; end: number }[] = [];
	for (const { playedAt } of plays) {
		const last = sessions.at(-1);
		if (last && playedAt < last.end + REST) last.end = playedAt;
		else sessions.push({ start: playedAt, end: playedAt });
	}
	return sessions;
}

const playsSince = ({ plays }: State, userId: number, from: number) =>
	plays.filter(play => play.userId === userId && play.playedAt >= from);

/** La sesión en curso y, si ya llegó al límite de tiempo, hasta cuándo descansar. */
function openSession(state: State, userId: number, now: number) {
	const last = sessionsOf(playsSince(state, userId, now - 3 * 60 * MINUTE)).at(
		-1,
	);
	if (!last || now >= last.end + REST) return { played: 0 };
	const minutes = valueAt(limitsOf(state, userId).sessionMinutes, now);
	return {
		played: Math.floor((now - last.start) / MINUTE),
		restUntil:
			now >= last.start + minutes * MINUTE ? last.end + REST : undefined,
	};
}

const lostToday = (state: State, userId: number, now: number) =>
	playsSince(state, userId, startOfDay(dayOf(now))).reduce(
		(lost, { amount, payout }) => lost + amount - payout,
		0,
	);

const isoOrNull = (at?: number) => (at ? new Date(at).toISOString() : null);

export function describeLimits(
	state: State,
	userId: number,
	now: number,
): Limits {
	const limits = limitsOf(state, userId);
	const { played, restUntil } = openSession(state, userId, now);
	return {
		dailyLoss: describeLimit(limits.dailyLoss, now),
		maxBet: describeLimit(limits.maxBet, now),
		sessionMinutes: describeLimit(limits.sessionMinutes, now),
		lostToday: lostToday(state, userId, now),
		sessionPlayed: played,
		restUntil: isoOrNull(restUntil),
		breakUntil: isoOrNull(
			limits.breakUntil && now < limits.breakUntil
				? limits.breakUntil
				: undefined,
		),
	};
}

/** Bajar rige ya; subir, en un día. */
export function changeLimits(
	state: State,
	userId: number,
	wanted: Partial<Record<LimitName, number>>,
	now: number,
) {
	const limits = { ...limitsOf(state, userId) };
	for (const name of ['dailyLoss', 'maxBet', 'sessionMinutes'] as const) {
		const next = wanted[name];
		if (next === undefined || next === null) continue;
		const value = valueAt(limits[name], now);
		limits[name] =
			next > value ? { value, next, nextAt: now + DAY } : { value: next };
	}
	state.limits[userId] = limits;
}

/** Una pausa se puede alargar, nunca acortar. */
export function takeBreak(
	state: State,
	userId: number,
	days: number,
	now: number,
) {
	const limits = limitsOf(state, userId);
	const until = now + days * DAY;
	if (limits.breakUntil && until < limits.breakUntil)
		throw conflict(
			'ON_BREAK',
			'Ya tenés una pausa más larga',
			limits.breakUntil,
		);
	state.limits[userId] = { ...limits, breakUntil: until };
}

/** Lanza el rechazo que corresponda, en el mismo orden que el back. */
export function checkBet(
	state: State,
	user: Account,
	amount: number,
	now: number,
) {
	const limits = limitsOf(state, user.idUser);
	if (limits.breakUntil && now < limits.breakUntil)
		throw conflict('ON_BREAK', 'Estás en una pausa', limits.breakUntil);
	const { restUntil } = openSession(state, user.idUser, now);
	if (restUntil)
		throw conflict(
			'SESSION_LIMIT',
			'Llegaste a tu tiempo de juego. Descansá un rato',
			restUntil,
		);
	const maxBet = valueAt(limits.maxBet, now);
	if (amount > maxBet)
		throw conflict(
			'BET_ABOVE_LIMIT',
			`Tu apuesta máxima es de ${maxBet} créditos`,
		);
	const left =
		valueAt(limits.dailyLoss, now) - lostToday(state, user.idUser, now);
	if (amount > left)
		throw conflict(
			'DAILY_LOSS_LIMIT',
			left > 0
				? `Hoy podés arriesgar hasta ${left} créditos más`
				: 'Llegaste a tu límite de pérdida de hoy',
			startOfDay(dayOf(now)) + DAY,
		);
	if (amount > user.credits)
		throw conflict(
			'INSUFFICIENT_CREDITS',
			'No te alcanzan los créditos para esta apuesta',
		);
}

/** Mueve los créditos y guarda la jugada. */
export function settle(
	state: State,
	user: Account,
	amount: number,
	{ game, bet, outcome, multiplier, returnRate }: Spin,
	now: number,
) {
	checkBet(state, user, amount, now);
	const payout = amount * multiplier;
	user.credits += payout - amount;
	state.plays.push({
		id: ++state.lastId,
		userId: user.idUser,
		game,
		bet,
		outcome,
		amount,
		payout,
		expectedPayout: amount * returnRate,
		playedAt: now,
	});
	return {
		result: payout > 0 ? ('WIN' as const) : ('LOSE' as const),
		newCredit: user.credits,
		winningAmount: payout,
	};
}

const sum = (values: number[]) =>
	values.reduce((total, value) => total + value, 0);

function totals(plays: Play[]): Totals {
	const wagered = sum(plays.map(({ amount }) => amount));
	const paid = sum(plays.map(({ payout }) => payout));
	const expected =
		sum(plays.map(({ expectedPayout }) => expectedPayout)) - wagered;
	return {
		minutes: sum(
			sessionsOf(plays).map(
				({ start, end }) => Math.floor((end - start) / MINUTE) + 1,
			),
		),
		plays: plays.length,
		wagered,
		paid,
		net: paid - wagered,
		expectedNet: Math.round(expected * 10) / 10,
	};
}

export function describeStats(
	state: State,
	userId: number,
	days: StatsDays,
	now: number,
): Stats {
	const today = startOfDay(dayOf(now));
	const dates = Array.from({ length: days }, (_, index) =>
		dayOf(today - (days - 1 - index) * DAY),
	);
	const plays = playsSince(state, userId, startOfDay(dates[0]));
	return {
		total: totals(plays),
		days: dates.map(date => ({
			date,
			totals: totals(plays.filter(({ playedAt }) => dayOf(playedAt) === date)),
		})),
		games: GAMES.map(game => ({
			game,
			totals: totals(plays.filter(play => play.game === game)),
		})),
	};
}
