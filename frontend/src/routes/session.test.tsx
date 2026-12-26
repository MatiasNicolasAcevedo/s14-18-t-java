import { screen } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { api } from '@/services/api';
import { signedIn } from '@/store/session/slice';
import { renderApp } from '@/test/renderApp';
import { API, problem, server } from '@/test/server';

const rejected = () =>
	problem(401, 'UNAUTHENTICATED', 'Iniciá sesión para continuar');

describe('sesión', () => {
	it('sin sesión, el panel lleva al ingreso', () => {
		renderApp('/juegos/ruleta');

		expect(
			screen.getByRole('heading', { name: 'Ingreso' }),
		).toBeInTheDocument();
	});

	it('con sesión, el ingreso lleva al panel', async () => {
		renderApp('/login', { token: 'vigente' });

		expect(await screen.findByText('Hola, Ana')).toBeInTheDocument();
	});

	it('si la API rechaza el token, vuelve al ingreso y explica por qué', async () => {
		server.use(http.get(`${API}/user`, rejected));
		const { store } = renderApp('/panel', { token: 'vencido' });

		expect(await screen.findByText(/Tu sesión venció/)).toBeInTheDocument();
		expect(localStorage.getItem('token_awaregaming_v1')).toBeNull();
		expect(store.getState().api.queries).toEqual({});
	});

	it('una respuesta tardía de la sesión anterior no cierra la nueva', async () => {
		server.use(
			http.get(`${API}/user`, async () => {
				await delay(50);
				return rejected();
			}),
		);
		const { store } = renderApp('/', {});
		store.dispatch(signedIn('viejo'));
		const late = store.dispatch(api.endpoints.getProfile.initiate());
		store.dispatch(signedIn('nuevo'));
		await late;

		expect(store.getState().session).toEqual({
			token: 'nuevo',
			expired: false,
		});
	});

	it('otra falla del perfil no cierra la sesión y se puede reintentar', async () => {
		server.use(
			http.get(
				`${API}/user`,
				() => new HttpResponse('<html>', { status: 502 }),
				{
					once: true,
				},
			),
		);
		const { user, store } = renderApp('/panel', {
			token: 'vigente',
		});

		expect(await screen.findByRole('alert')).toHaveTextContent(
			/Algo salió mal/,
		);
		await user.click(screen.getByRole('button', { name: 'Reintentar' }));

		expect(await screen.findByText('Hola, Ana')).toBeInTheDocument();
		expect(store.getState().session.token).toBe('vigente');
	});

	it('al salir no queda nada de la persona en memoria', async () => {
		const { store, user } = renderApp('/panel', { token: 'vigente' });
		await screen.findByText('Hola, Ana');

		await user.click(screen.getByRole('link', { name: 'Tu cuenta' }));
		await user.click(
			await screen.findByRole('button', { name: 'Cerrar sesión' }),
		);

		expect(
			await screen.findByRole('link', { name: 'Crear una cuenta' }),
		).toBeInTheDocument();
		expect(store.getState().api.queries).toEqual({});
	});
});
