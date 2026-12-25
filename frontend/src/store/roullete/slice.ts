import { PayloadAction, createSlice, isAnyOf } from '@reduxjs/toolkit';
import { Roullete } from '@/types/roullete';
import { sessionExpired, signedOut } from '../session/slice';

const initialState: Roullete = {
	selectedBetType: '',
	selectedBetAmount: '',
	selectedBetNumber: '',
	result: '',
	winningNumber: null,
	winningAmount: 0,
	numberColor: '',
};

export const roulleteSlice = createSlice({
	name: 'roullete',
	initialState,
	reducers: {
		setSelectedBetType: (
			state,
			action: PayloadAction<Roullete['selectedBetType']>,
		) => {
			const { payload } = action;
			state.selectedBetType = payload;
			return state;
		},
		setSelectedBetAmount: (
			state,
			action: PayloadAction<Roullete['selectedBetAmount']>,
		) => {
			const { payload } = action;
			state.selectedBetAmount = payload;
			return state;
		},
		setResult: (
			state,
			action: PayloadAction<
				Pick<
					Roullete,
					'result' | 'winningNumber' | 'winningAmount' | 'numberColor'
				>
			>,
		) => {
			const { payload } = action;
			state.result = payload.result;
			state.winningNumber = payload.winningNumber;
			state.winningAmount = payload.winningAmount;
			state.numberColor = payload.numberColor;
			return state;
		},
		reset: () => initialState,
	},
	// La jugada es de quien tenía la sesión
	extraReducers: builder =>
		builder.addMatcher(isAnyOf(signedOut, sessionExpired), () => initialState),
});

export const { setSelectedBetType, setSelectedBetAmount, setResult, reset } =
	roulleteSlice.actions;
