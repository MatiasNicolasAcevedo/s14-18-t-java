import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { API, server } from '@/test/server';

describe('ayuda', () => {
	it('las líneas se ven sin cuenta, se llaman con un toque y citan su fuente oficial', () => {
		renderApp('/ayuda');

		const lines = screen
			.getAllByRole('link', { name: /Llamar al/ })
			.map(link => link.closest('li')!);
		expect(
			lines.map(line =>
				within(line)
					.getByRole('link', { name: /Llamar al/ })
					.getAttribute('href'),
			),
		).toEqual(['tel:141', 'tel:08004444000', 'tel:08006666006']);
		for (const line of lines) {
			const [, ...sources] = within(line).getAllByRole('link');
			expect(sources.length).toBeGreaterThan(0);
			for (const source of sources)
				expect(source.getAttribute('href')).toMatch(
					/^https:\/\/([\w-]+\.)*gob\.ar\//,
				);
		}
	});
});

describe('soporte', () => {
	it('manda el mensaje y avisa que llegó', async () => {
		const sent: unknown[] = [];
		server.use(
			http.post(`${API}/support`, async ({ request }) => {
				sent.push(await request.json());
				return new HttpResponse(null, { status: 201 });
			}),
		);
		const { user } = renderApp('/soporte', { token: 'vigente' });
		const send = await screen.findByRole('button', { name: 'Enviar mensaje' });

		await user.click(send);
		expect(screen.getByLabelText('Asunto')).toHaveFocus();
		expect(sent).toEqual([]);

		await user.type(screen.getByLabelText('Asunto'), 'Mi cuenta');
		await user.type(screen.getByLabelText('Mensaje'), 'No puedo entrar');
		await user.click(send);

		expect(
			await screen.findByText('Recibimos tu mensaje.'),
		).toBeInTheDocument();
		expect(sent).toEqual([
			{ subject: 'Mi cuenta', description: 'No puedo entrar' },
		]);
		expect(screen.getByLabelText('Mensaje')).toHaveValue('');

		await user.click(send);
		expect(screen.queryByText('Recibimos tu mensaje.')).not.toBeInTheDocument();
	});

	it('si falla, conserva lo escrito', async () => {
		server.use(http.post(`${API}/support`, () => HttpResponse.error()));
		const { user } = renderApp('/soporte', { token: 'vigente' });

		await user.type(await screen.findByLabelText('Asunto'), 'Mi cuenta');
		await user.type(screen.getByLabelText('Mensaje'), 'No puedo entrar');
		await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

		expect(
			await screen.findByText(/No pudimos conectarnos/),
		).toBeInTheDocument();
		expect(screen.getByLabelText('Mensaje')).toHaveValue('No puedo entrar');
	});
});
