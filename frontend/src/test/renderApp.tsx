import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '@/routes/AppRoutes';
import { createStore } from '@/store';
import { signedIn } from '@/store/session/slice';

/** Muestra la app en una ruta, con sesión si se pasa un token. */
export function renderApp(path: string, { token }: { token?: string } = {}) {
	const store = createStore();
	if (token) store.dispatch(signedIn(token));
	render(
		<Provider store={store}>
			<MemoryRouter initialEntries={[path]}>
				<AppRoutes />
			</MemoryRouter>
		</Provider>,
	);
	return { store, user: userEvent.setup() };
}
