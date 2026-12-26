import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { ana, API, problem, server } from '@/test/server';

const open = async (form: string) => {
	const { user } = renderApp('/cuenta', { token: 'vigente' });
	return {
		user,
		form: within(await screen.findByRole('form', { name: form })),
	};
};

describe('cuenta', () => {
	it('guarda los datos sin tocar la contraseña y los muestra al día', async () => {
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
		const { user, form } = await open('Tus datos');

		await user.clear(form.getByLabelText('Nombre'));
		await user.click(form.getByRole('button', { name: 'Guardar datos' }));
		expect(form.getByLabelText('Nombre')).toBeInvalid();
		expect(form.getByLabelText('Nombre')).toHaveFocus();

		await user.type(form.getByLabelText('Nombre'), 'Anahí');
		await user.click(form.getByRole('button', { name: 'Guardar datos' }));

		expect(await screen.findByText('Datos guardados.')).toBeInTheDocument();
		expect(
			await screen.findByRole('heading', { name: 'Anahí Prueba' }),
		).toBeInTheDocument();
		expect(body).toEqual({
			firstName: 'Anahí',
			lastName: 'Prueba',
			dni: '30111222',
		});
	});

	it('muestra al lado del campo lo que rechaza la API', async () => {
		server.use(
			http.put(`${API}/user/7`, () =>
				problem(400, 'INVALID_REQUEST', 'Revisá los datos enviados', {
					dni: 'Usá hasta 20 caracteres',
				}),
			),
		);
		const { user, form } = await open('Tus datos');

		await user.click(form.getByRole('button', { name: 'Guardar datos' }));

		expect(
			await form.findByText('Usá hasta 20 caracteres'),
		).toBeInTheDocument();
	});

	it('cambiar la contraseña pide la actual y muestra si no es la correcta', async () => {
		const bodies: unknown[] = [];
		server.use(
			http.put(`${API}/user/7`, async ({ request }) => {
				const body = (await request.json()) as { currentPassword: string };
				bodies.push(body);
				return body.currentPassword === 'la de siempre'
					? HttpResponse.json({ message: 'ok', data: ana })
					: problem(400, 'BAD_PASSWORD', 'La contraseña actual no es correcta');
			}),
		);
		const { user, form } = await open('Contraseña');
		const submit = () =>
			user.click(form.getByRole('button', { name: 'Cambiar contraseña' }));

		await user.type(
			form.getByLabelText('Contraseña nueva'),
			'otra clave larga',
		);
		await submit();
		expect(form.getByLabelText('Contraseña actual')).toBeInvalid();
		expect(form.getByLabelText('Repetir contraseña nueva')).toBeInvalid();
		expect(bodies).toEqual([]);

		await user.type(
			form.getByLabelText('Repetir contraseña nueva'),
			'otra clave larga',
		);
		await user.type(form.getByLabelText('Contraseña actual'), 'equivocada');
		await submit();
		expect(
			await form.findByText('La contraseña actual no es correcta'),
		).toBeInTheDocument();

		await user.clear(form.getByLabelText('Contraseña actual'));
		await user.type(form.getByLabelText('Contraseña actual'), 'la de siempre');
		await submit();
		expect(await form.findByText('Contraseña cambiada.')).toBeInTheDocument();
		expect(form.getByLabelText('Contraseña nueva')).toHaveValue('');
		expect(bodies.at(-1)).toEqual({
			password: 'otra clave larga',
			currentPassword: 'la de siempre',
		});
	});
});
