import {
	combineReducers,
	configureStore,
	createListenerMiddleware,
	isAnyOf,
} from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '@/services/api';
import { roulleteSlice } from './roullete/slice';
import { sessionExpired, sessionSlice, signedOut } from './session/slice';

const rootReducer = combineReducers({
	[api.reducerPath]: api.reducer,
	session: sessionSlice.reducer,
	roullete: roulleteSlice.reducer,
});

export function createStore() {
	// Al terminar una sesión no puede quedar nada de esa persona en memoria
	const listener = createListenerMiddleware();
	listener.startListening({
		matcher: isAnyOf(signedOut, sessionExpired),
		effect: (_action, { dispatch }) => {
			dispatch(api.util.resetApiState());
		},
	});
	return configureStore({
		reducer: rootReducer,
		middleware: getDefault =>
			getDefault().prepend(listener.middleware).concat(api.middleware),
	});
}

export type AppStore = ReturnType<typeof createStore>;
export type RootState = ReturnType<typeof rootReducer>;

export const useAppDispatch = useDispatch.withTypes<AppStore['dispatch']>();
export const useAppSelector = useSelector.withTypes<RootState>();
