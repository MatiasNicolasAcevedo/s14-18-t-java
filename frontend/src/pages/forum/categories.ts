import type { PostCategory } from '@/types/forum';

export const CATEGORY_NAMES: Record<PostCategory, string> = {
	RESPONSIBLE_PLAY: 'Juego consciente',
	WELLBEING: 'Bienestar',
	GAMES: 'Juegos',
	COMMUNITY: 'Comunidad',
};

export const CATEGORIES = Object.keys(CATEGORY_NAMES) as PostCategory[];

export const isCategory = (value: string | null): value is PostCategory =>
	value !== null && Object.hasOwn(CATEGORY_NAMES, value);
