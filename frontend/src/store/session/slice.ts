import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

const TOKEN_KEY = 'token_awaregaming_v1';

export interface Session {
	token: string;
	/** La API rechazó el token: el ingreso avisa por qué se volvió ahí. */
	expired: boolean;
}

const initialState = (): Session => ({
	token: localStorage.getItem(TOKEN_KEY) ?? '',
	expired: false,
});

export const sessionSlice = createSlice({
	name: 'session',
	initialState,
	reducers: {
		signedIn: (_state, { payload }: PayloadAction<string>) => {
			localStorage.setItem(TOKEN_KEY, payload);
			return { token: payload, expired: false };
		},
		signedOut: () => {
			localStorage.removeItem(TOKEN_KEY);
			return { token: '', expired: false };
		},
		sessionExpired: () => {
			localStorage.removeItem(TOKEN_KEY);
			return { token: '', expired: true };
		},
	},
});

export const { signedIn, signedOut, sessionExpired } = sessionSlice.actions;
