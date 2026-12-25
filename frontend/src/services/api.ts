import {
	type BaseQueryFn,
	createApi,
	type FetchArgs,
	fetchBaseQuery,
} from '@reduxjs/toolkit/query/react';
import { sessionExpired, type Session } from '@/store/session/slice';
import type { Credentials, Registration } from '@/types/session';
import type { PlayRoulleteDTO, RoulleteResult } from '@/types/roullete';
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
	tagTypes: ['Profile'],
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
		updateProfile: build.mutation<User, { id: number; changes: UserUpdate }>({
			query: ({ id, changes }) => ({
				url: `/user/${id}`,
				method: 'PUT',
				body: changes,
			}),
			invalidatesTags: (_result, error) => (error ? [] : ['Profile']),
		}),
		playRoulette: build.mutation<RoulleteResult, PlayRoulleteDTO>({
			query: body => ({ url: '/game/play-roulette', method: 'POST', body }),
			invalidatesTags: ['Profile'],
		}),
	}),
});

export const {
	useLoginMutation,
	useRegisterMutation,
	useGetProfileQuery,
	useUpdateProfileMutation,
	usePlayRouletteMutation,
} = api;
