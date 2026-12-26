import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { ana, API, problem, server } from '@/test/server';

const submit = async (
	user: ReturnType<typeof renderApp>['user'],
	email = ana.email,
	password = 'una clave larga',
) => {
	if (email) await user.type(screen.getByLabelText('Email'), email);
	if (password) await user.type(screen.getByLabelText('Contraseña'), password);
	await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
};

describe('ingreso', () => {
	it('usa /v1/api/auth/login y entra al panel con el token recibido', async () => {
		let body: unknown;
		server.use(
			http.post(`${API}/auth/login`, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json({ data: { token: 'nuevo' }, message: 'ok' });
			}),
			http.get(`${API}/user`, ({ request }) =>
				request.headers.get('Authorization') === 'Bearer nuevo'
					? HttpResponse.json(ana)
					: problem(401, 'UNAUTHENTICATED', 'Iniciá sesión para continuar'),
			),
		);
		const { user } = renderApp('/login');

		await submit(user);

		expect(await screen.findByText('Ana Prueba')).toBeInTheDocument();
		expect(body).toEqual({ email: ana.email, password: 'una clave larga' });
		expect(localStorage.getItem('token_awaregaming_v1')).toBe('nuevo');
	});

	it('si las credenciales no sirven, muestra el error y se queda en el ingreso', async () => {
		server.use(
			http.post(`${API}/auth/login`, () =>
				problem(
					401,
					'BAD_CREDENTIALS',
					'El email o la contraseña no son correctos',
				),
			),
		);
		const { user } = renderApp('/login');

		await submit(user);

		await waitFor(() =>
			expect(screen.getByRole('alert')).toHaveTextContent(
				'El email o la contraseña no son correctos',
			),
		);
		expect(
			screen.getByRole('heading', { name: 'Ingreso' }),
		).toBeInTheDocument();
		expect(screen.queryByText(/sesión venció/)).not.toBeInTheDocument();
		expect(localStorage.getItem('token_awaregaming_v1')).toBeNull();
	});

	it('sin conexión lo dice y deja volver a probar', async () => {
		server.use(http.post(`${API}/auth/login`, () => HttpResponse.error()));
		const { user } = renderApp('/login');

		await submit(user);

		await waitFor(() =>
			expect(screen.getByRole('alert')).toHaveTextContent(
				/No pudimos conectarnos/,
			),
		);
		expect(
			screen.getByRole('button', { name: 'Iniciar sesión' }),
		).toBeEnabled();
	});

	it('no llama a la API con datos incompletos y marca cada campo', async () => {
		const { user } = renderApp('/login');

		await submit(user, 'sin-arroba', '');

		expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(
			'Ingresá un email válido',
		);
		expect(screen.getByLabelText('Contraseña')).toBeInvalid();
		expect(screen.getByLabelText('Email')).toHaveFocus();
	});
});
