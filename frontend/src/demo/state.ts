import type { GameType, LimitName } from '@/types/play';
import type { PostCategory } from '@/types/forum';
import type { User } from '@/types/user';
import { initialState } from './seed';

/** Los momentos son milisegundos, como `Date.now()`. */
export interface Account extends User {
	/** Resumen de la contraseña: ni en la demo se guarda tal cual. */
	secret: string;
}

export interface Play {
	id: number;
	userId: number;
	game: GameType;
	bet: string;
	outcome: string;
	amount: number;
	payout: number;
	expectedPayout: number;
	playedAt: number;
}

export interface StoredLimit {
	value: number;
	next?: number;
	nextAt?: number;
}

export type StoredLimits = Record<LimitName, StoredLimit> & {
	breakUntil?: number;
};

export interface StoredComment {
	id: number;
	comment: string;
	userId: number;
	createdAt: number;
	edited: boolean;
}

export interface StoredPost {
	id: number;
	title: string;
	description: string;
	category: PostCategory;
	userId: number;
	createdAt: number;
	edited: boolean;
	/** Quiénes le dieron me gusta. */
	likes: number[];
	comments: StoredComment[];
}

export interface State {
	/** Subila al cambiar la forma de los datos o los de ejemplo: quien vuelve empieza de nuevo. */
	version: 1;
	users: Account[];
	plays: Play[];
	/** Por persona; sin entrada, rigen los límites iniciales. */
	limits: Record<number, StoredLimits>;
	posts: StoredPost[];
	/** Último número usado para un `id`. */
	lastId: number;
	/** Último día en que se repartieron los créditos diarios. */
	creditedOn: string;
}

const KEY = 'aware-gaming-demo';

export async function readState(now: number): Promise<State> {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? '') as State;
		if (saved.version === 1) return saved;
	} catch {
		// Todavía no hay nada guardado, o no se puede leer
	}
	return initialState(now);
}

export const saveState = (state: State) =>
	localStorage.setItem(KEY, JSON.stringify(state));

export const clearState = () => localStorage.removeItem(KEY);

/** Buenos Aires no cambia la hora: siempre tres horas menos que UTC. */
const OFFSET = 3 * 60 * 60 * 1000;

/** `AAAA-MM-DD` en Buenos Aires. */
export const dayOf = (at: number) =>
	new Date(at - OFFSET).toISOString().slice(0, 10);

export const startOfDay = (day: string) => Date.parse(`${day}T00:00Z`) + OFFSET;

export async function secretOf(email: string, password: string) {
	const bytes = new TextEncoder().encode(`${email}\n${password}`);
	const digest = await crypto.subtle.digest('SHA-256', bytes);
	return Array.from(new Uint8Array(digest), byte =>
		byte.toString(16).padStart(2, '0'),
	).join('');
}
