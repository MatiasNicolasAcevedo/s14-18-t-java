import {
	type BaseQueryFn,
	createApi,
	type FetchArgs,
	fetchBaseQuery,
} from '@reduxjs/toolkit/query/react';
import { sessionExpired, type Session } from '@/store/session/slice';
import type { Credentials, Registration } from '@/types/session';
import type {
	DiceBet,
	DiceResult,
	LimitName,
	Limits,
	OddsByGame,
	PlayPage,
	RouletteBet,
	RouletteResult,
	SlotResult,
	Stats,
	StatsDays,
} from '@/types/play';
import type {
	Comment,
	Post,
	PostCategory,
	PostDraft,
	PostPage,
} from '@/types/forum';
import type { User, UserUpdate } from '@/types/user';
import { type ApiError, toApiError } from './apiError';

const rawBaseQuery = fetchBaseQuery({
	baseUrl: `${import.meta.env.VITE_API_URL}/api`,
	// Una respuesta que no es JSON no tiene que tapar el código HTTP
	responseHandler: async response => {
		const text = await response.text();
		try {
			return text ? JSON.parse(text) : null;
		} catch {
			return null;
		}
	},
	prepareHeaders: (headers, { getState }) => {
		const { token } = (getState() as { session: Session }).session;
		if (token) headers.set('Authorization', `Bearer ${token}`);
	},
});

/** Único lugar que habla con la API: suma el token, traduce los errores y cierra la sesión vencida. */
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, ApiError> = async (
	args,
	api,
	extra,
) => {
	const token = () => (api.getState() as { session: Session }).session.token;
	const usedToken = token();
	const { data, error } = await rawBaseQuery(args, api, extra);
	if (!error) return { data };

	const apiError = toApiError(error.status, error.data);
	// Una respuesta tardía de otra sesión no cierra la actual
	if (apiError.code === 'UNAUTHENTICATED' && usedToken && usedToken === token())
		api.dispatch(sessionExpired());
	return { error: apiError };
};

interface AuthResponse {
	data: { token: string };
}

const readToken = (response: AuthResponse) => response.data.token;

export const api = createApi({
	baseQuery,
	tagTypes: ['Profile', 'Play', 'Forum', 'PostList'],
	endpoints: build => ({
		login: build.mutation<string, Credentials>({
			query: body => ({ url: '/auth/login', method: 'POST', body }),
			transformResponse: readToken,
		}),
		register: build.mutation<string, Registration>({
			query: body => ({ url: '/auth/register', method: 'POST', body }),
			transformResponse: readToken,
		}),
		getProfile: build.query<User, void>({
			query: () => '/user',
			providesTags: ['Profile'],
		}),
		updateProfile: build.mutation<unknown, { id: number; changes: UserUpdate }>(
			{
				query: ({ id, changes }) => ({
					url: `/user/${id}`,
					method: 'PUT',
					body: changes,
				}),
				invalidatesTags: (_result, error) => (error ? [] : ['Profile']),
			},
		),
		getOdds: build.query<OddsByGame, void>({ query: () => '/game/odds' }),
		getLimits: build.query<Limits, void>({
			query: () => '/limits',
			providesTags: ['Play'],
		}),
		changeLimits: build.mutation<Limits, Partial<Record<LimitName, number>>>({
			query: body => ({ url: '/limits', method: 'PUT', body }),
			invalidatesTags: ['Play'],
		}),
		takeBreak: build.mutation<Limits, { days: number }>({
			query: body => ({ url: '/limits/break', method: 'POST', body }),
			invalidatesTags: ['Play'],
		}),
		getStats: build.query<Stats, StatsDays>({
			query: days => `/stats?days=${days}`,
			providesTags: ['Play'],
		}),
		getPlays: build.query<PlayPage, number>({
			query: page => `/plays?page=${page}`,
			providesTags: ['Play'],
		}),
		// Sin invalidar nada: los créditos se actualizan cuando termina la animación (games/useGame.ts)
		playRoulette: build.mutation<RouletteResult, RouletteBet>({
			query: body => ({ url: '/game/play-roulette', method: 'POST', body }),
		}),
		playDice: build.mutation<DiceResult, DiceBet>({
			query: body => ({ url: '/game/play-dice', method: 'POST', body }),
		}),
		playSlot: build.mutation<SlotResult, { betAmount: number }>({
			query: body => ({ url: '/game/play-slot', method: 'POST', body }),
		}),
		getPosts: build.query<PostPage, { category?: PostCategory; page: number }>({
			query: params => ({ url: '/posts', params }),
			providesTags: ['PostList'],
		}),
		getPost: build.query<Post, number>({
			query: id => `/posts/${id}`,
			providesTags: ['Forum'],
		}),
		/** Sin `id` publica uno nuevo. */
		savePost: build.mutation<Post, { id?: number; draft: PostDraft }>({
			query: ({ id, draft }) => ({
				url: id ? `/posts/${id}` : '/posts',
				method: id ? 'PUT' : 'POST',
				body: draft,
			}),
			invalidatesTags: ['Forum', 'PostList'],
		}),
		deletePost: build.mutation<void, number>({
			query: id => ({ url: `/posts/${id}`, method: 'DELETE' }),
			// Solo la lista: el tema abierto ya no está, y pedirlo de nuevo daría error
			invalidatesTags: ['PostList'],
		}),
		likePost: build.mutation<void, { id: number; like: boolean }>({
			query: ({ id, like }) => ({
				url: `/posts/${id}/like`,
				method: like ? 'PUT' : 'DELETE',
			}),
			invalidatesTags: ['Forum', 'PostList'],
		}),
		getComments: build.query<Comment[], number>({
			query: postId => `/posts/${postId}/comments`,
			providesTags: ['Forum'],
		}),
		addComment: build.mutation<Comment, { postId: number; comment: string }>({
			query: ({ postId, comment }) => ({
				url: `/posts/${postId}/comments`,
				method: 'POST',
				body: { comment },
			}),
			invalidatesTags: ['Forum', 'PostList'],
		}),
		editComment: build.mutation<Comment, { id: number; comment: string }>({
			query: ({ id, comment }) => ({
				url: `/comments/${id}`,
				method: 'PUT',
				body: { comment },
			}),
			invalidatesTags: ['Forum', 'PostList'],
		}),
		deleteComment: build.mutation<void, number>({
			query: id => ({ url: `/comments/${id}`, method: 'DELETE' }),
			invalidatesTags: ['Forum', 'PostList'],
		}),
		askSupport: build.mutation<
			unknown,
			{ subject: string; description: string }
		>({
			query: body => ({ url: '/support', method: 'POST', body }),
		}),
	}),
});

export const {
	useGetPostsQuery,
	useGetPostQuery,
	useSavePostMutation,
	useDeletePostMutation,
	useLikePostMutation,
	useGetCommentsQuery,
	useAddCommentMutation,
	useEditCommentMutation,
	useDeleteCommentMutation,
	useAskSupportMutation,
	useLoginMutation,
	useRegisterMutation,
	useGetProfileQuery,
	useUpdateProfileMutation,
	useGetOddsQuery,
	useGetLimitsQuery,
	useChangeLimitsMutation,
	useTakeBreakMutation,
	useGetStatsQuery,
	useGetPlaysQuery,
	usePlayRouletteMutation,
	usePlayDiceMutation,
	usePlaySlotMutation,
} = api;
