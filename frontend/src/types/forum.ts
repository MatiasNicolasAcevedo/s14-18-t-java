export type PostCategory =
	'RESPONSIBLE_PLAY' | 'WELLBEING' | 'GAMES' | 'COMMUNITY';

export interface Author {
	id: number;
	name: string;
}

export interface Post {
	id: number;
	title: string;
	description: string;
	category: PostCategory;
	author: Author;
	createdAt: string;
	edited: boolean;
	comments: number;
	likes: number;
	/** Si a quien tiene la sesión le gusta. */
	liked: boolean;
}

export interface PostPage {
	posts: Post[];
	page: number;
	totalPages: number;
}

export interface PostDraft {
	title: string;
	description: string;
	category: PostCategory;
}

export interface Comment {
	id: number;
	comment: string;
	author: Author;
	createdAt: string;
	edited: boolean;
}
