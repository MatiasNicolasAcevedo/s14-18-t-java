import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { ana, API, problem, server } from '@/test/server';

const openForm = async () => {
	const { user } = renderApp('/dashboard/profile', { token: 'vigente' });
	await user.click(await screen.findByRole('button', { name: 'Ver Perfil' }));
	return user;
};

describe('edición del perfil', () => {
	it('guarda sin tocar la contraseña y muestra los datos nuevos', async () => {
		let saved = ana;
		let body: unknown;
		server.use(
			http.get(`${API}/user`, () => HttpResponse.json(saved)),
			http.put(`${API}/user/7`, async ({ request }) => {
				body = await request.json();
				saved = { ...ana, firstName: 'Anahí' };
				return HttpResponse.json({ message: 'ok', data: saved });
			}),
		);
		const user = await openForm();

		await user.clear(screen.getByLabelText('Nombre'));
		await user.type(screen.getByLabelText('Nombre'), 'Anahí');
		await user.click(screen.getByRole('button', { name: 'Guardar' }));

		expect(await screen.findByText('Anahí Prueba')).toBeInTheDocument();
		expect(body).toEqual({
			firstName: 'Anahí',
			lastName: 'Prueba',
			dni: '30111222',
		});
		expect(screen.queryByLabelText('Nombre')).not.toBeInTheDocument();
	});

	it('pide la contraseña actual y muestra si no es la correcta', async () => {
		server.use(
			http.put(`${API}/user/7`, () =>
				problem(400, 'BAD_PASSWORD', 'La contraseña actual no es correcta'),
			),
		);
		const user = await openForm();

		await user.type(
			screen.getByLabelText(/Contraseña nueva/),
			'otra clave larga',
		);
		await user.click(screen.getByRole('button', { name: 'Guardar' }));
		expect(screen.getByLabelText('Contraseña actual')).toBeInvalid();

		await user.type(screen.getByLabelText('Contraseña actual'), 'equivocada');
		await user.click(screen.getByRole('button', { name: 'Guardar' }));
		expect(
			await screen.findByText('La contraseña actual no es correcta'),
		).toBeInTheDocument();
	});
});
