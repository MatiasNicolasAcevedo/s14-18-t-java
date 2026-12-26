import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { API, problem, server } from '@/test/server';

type User = ReturnType<typeof renderApp>['user'];

const fill = async (user: User, changes: Record<string, string> = {}) => {
	const values = {
		Nombre: 'Ana',
		Apellido: 'Li',
		Email: 'ana@awaregaming.test',
		DNI: '30111222',
		'Fecha de nacimiento': '1995-01-01',
		Contraseña: 'una clave larga',
		'Repetir contraseña': 'una clave larga',
		...changes,
	};
	for (const [label, value] of Object.entries(values))
		await user.type(screen.getByLabelText(label), value);
	await user.click(screen.getByLabelText(/Acepto las condiciones/));
	await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
};

describe('registro', () => {
	it('crea la cuenta y entra sin pedir los datos otra vez', async () => {
		let body: Record<string, unknown> = {};
		server.use(
			http.post(`${API}/auth/register`, async ({ request }) => {
				body = (await request.json()) as Record<string, unknown>;
				return HttpResponse.json({ data: { token: 'nuevo' }, message: 'ok' });
			}),
		);
		const { user } = renderApp('/register');

		await fill(user);

		expect(await screen.findByText('Ana Prueba')).toBeInTheDocument();
		expect(body).toMatchObject({ lastName: 'Li', dni: '30111222' });
		expect(body.age).toBeGreaterThanOrEqual(18);
	});

	it('una fecha válida no tapa los demás errores ni envía el formulario', async () => {
		const { user } = renderApp('/register');

		await fill(user, { Contraseña: 'corta', 'Repetir contraseña': 'otra' });

		expect(screen.getByLabelText('Contraseña')).toBeInvalid();
		expect(
			screen.getByLabelText('Repetir contraseña'),
		).toHaveAccessibleDescription('Las contraseñas no coinciden');
	});

	it('muestra lo que rechaza la API, en general y en cada campo', async () => {
		server.use(
			http.post(`${API}/auth/register`, () =>
				problem(400, 'INVALID_REQUEST', 'Revisá los datos enviados', {
					dni: 'Usá hasta 20 caracteres',
				}),
			),
		);
		const { user } = renderApp('/register');

		await fill(user);

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Revisá los datos enviados',
		);
		expect(screen.getByLabelText('DNI')).toHaveAccessibleDescription(
			'Usá hasta 20 caracteres',
		);
	});
});
