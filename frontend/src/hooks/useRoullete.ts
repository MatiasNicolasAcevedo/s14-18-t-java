import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { usePlayRouletteMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import { useAppDispatch, useAppSelector } from '@/store';
import {
	reset,
	setResult,
	setSelectedBetAmount,
	setSelectedBetType,
} from '@/store/roullete/slice';
import type { PlayRoulleteDTO } from '@/types/roullete';

const BET_TYPES: Record<string, PlayRoulleteDTO['betTypeRoulette']> = {
	WHITE: 'WHITE',
	COLOR: 'COLOR',
	'P A R': 'EVEN',
	'I M P A R': 'ODD',
	'1° 12': 'FIRST_DOZEN',
	'2° 12': 'SECOND_DOZEN',
	'3° 12': 'THIRD_DOZEN',
	'1 - 18': 'LOWER_NUMBERS',
	'19 - 36': 'HIGH_NUMBERS',
	C1: 'FIRST_ROW',
	C2: 'SECOND_ROW',
	C3: 'THIRD_ROW',
};

export function useRoullete() {
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const roullete = useAppSelector(state => state.roullete);
	const [play, { isLoading }] = usePlayRouletteMutation();

	const bet = async () => {
		const betTypeRoulette = BET_TYPES[roullete.selectedBetType] ?? 'NUMBER';
		const { data, error } = await play({
			betTypeRoulette,
			betAmount: parseInt(roullete.selectedBetAmount),
			...(betTypeRoulette === 'NUMBER' && {
				betNumber: parseInt(roullete.selectedBetType),
			}),
		});
		if (data) dispatch(setResult(data));
		else if (isApiError(error)) toast.error(error.message);
	};

	return {
		roullete,
		isLoading,
		bet,
		setBetType: (betType: string) => dispatch(setSelectedBetType(betType)),
		setBetAmount: (amount: string) => dispatch(setSelectedBetAmount(amount)),
		resetRoullete: () => dispatch(reset()),
		leave: () => {
			dispatch(reset());
			navigate('/dashboard/profile');
		},
	};
}
