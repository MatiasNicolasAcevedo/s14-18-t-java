import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { API, limits, problem, server } from '@/test/server';
import type { Limits } from '@/types/play';

const LATER = '2030-01-05T15:00:00Z';

/** Límites que la API recuerda entre pedidos. */
function rememberLimits(
	answer: (body: Record<string, number>) => Partial<Limits>,
) {
	let current: Limits = limits;
	const bodies: unknown[] = [];
	const save = async ({ request }: { request: Request }) => {
		const body = (await request.json()) as Record<string, number>;
		bodies.push(body);
		current = { ...current, ...answer(body) };
		return HttpResponse.json(current);
	};
	server.use(
		http.get(`${API}/limits`, () => HttpResponse.json(current)),
		http.put(`${API}/limits`, save),
		http.post(`${API}/limits/break`, save),
	);
	return bodies;
}

const open = async () => {
	const { user } = renderApp('/limites', { token: 'vigente' });
	return {
		user,
		loss: within(
			await screen.findByRole('region', { name: 'Pérdida por día' }),
		),
		pause: within(screen.getByRole('region', { name: 'Pausa' })),
	};
};

describe('límites', () => {
	it('bajar un límite rige en el momento', async () => {
		const bodies = rememberLimits(({ dailyLoss }) => ({
			dailyLoss: { value: dailyLoss, next: null, nextAt: null },
		}));
		const { user, loss } = await open();
		expect(loss.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
		await user.click(loss.getByRole('button'));

		fireEvent.change(loss.getByRole('slider'), { target: { value: '100' } });
		expect(loss.getByText('Bajarlo vale en el momento.')).toBeInTheDocument();
		await user.click(
			loss.getByRole('button', { name: 'Bajar a 100 créditos' }),
		);

		expect(await screen.findByText(/de 100 créditos/)).toBeInTheDocument();
		expect(bodies).toEqual([{ dailyLoss: 100 }]);
		expect(loss.getByRole('button', { name: 'Guardar' })).toHaveFocus();
	});

	it('subirlo queda en espera y se puede cancelar', async () => {
		const bodies = rememberLimits(({ dailyLoss }) => ({
			dailyLoss: {
				value: 200,
				next: dailyLoss > 200 ? dailyLoss : null,
				nextAt: dailyLoss > 200 ? LATER : null,
			},
		}));
		const { user, loss } = await open();

		fireEvent.change(loss.getByRole('slider'), { target: { value: '300' } });
		expect(loss.getByText(/tarda 24 horas/)).toBeInTheDocument();
		await user.click(
			loss.getByRole('button', { name: 'Subir a 300 créditos' }),
		);
		expect(await loss.findByText(/Pasa a/)).toHaveTextContent(
			'Pasa a 300 créditos el sábado, 5 de enero',
		);

		await user.click(loss.getByRole('button', { name: 'Cancelar el cambio' }));

		await waitFor(() =>
			expect(loss.queryByText(/Pasa a/)).not.toBeInTheDocument(),
		);
		expect(bodies).toEqual([{ dailyLoss: 300 }, { dailyLoss: 200 }]);
		await waitFor(() =>
			expect(
				screen.getByRole('region', { name: 'Pérdida por día' }),
			).toHaveFocus(),
		);
	});

	it('si la API no guarda el cambio, lo dice', async () => {
		server.use(
			http.put(`${API}/limits`, () =>
				problem(400, 'INVALID_REQUEST', 'Elegí entre 10 y 1000 créditos'),
			),
		);
		const { user, loss } = await open();

		fireEvent.change(loss.getByRole('slider'), { target: { value: '10' } });
		await user.click(loss.getByRole('button', { name: /Bajar/ }));

		expect(
			await loss.findByText('Elegí entre 10 y 1000 créditos'),
		).toBeInTheDocument();
	});

	it('sin conexión ofrece reintentar', async () => {
		server.use(
			http.get(`${API}/limits`, () => HttpResponse.error(), { once: true }),
		);
		const { user } = renderApp('/limites', { token: 'vigente' });

		await user.click(await screen.findByRole('button', { name: 'Reintentar' }));

		expect(
			await screen.findByRole('region', { name: 'Pausa' }),
		).toBeInTheDocument();
	});
});

describe('pausa', () => {
	it('se confirma antes de empezar, porque no se puede cancelar', async () => {
		const bodies = rememberLimits(() => ({ breakUntil: LATER }));
		const { user, pause } = await open();

		await user.click(pause.getByRole('radio', { name: '7 días' }));
		const start = () =>
			user.click(
				pause.getByRole('button', { name: 'Empezar una pausa de 7 días' }),
			);
		await start();
		const leave = within(screen.getByRole('dialog')).getByRole('button', {
			name: 'Ahora no',
		});
		expect(leave).toHaveFocus();
		await user.click(leave);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(bodies).toEqual([]);

		await start();
		expect(
			screen.getByRole('dialog', { name: '¿Empezar 7 días de pausa?' }),
		).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Empezar la pausa' }));

		expect(await screen.findByText('Estás en una pausa')).toBeInTheDocument();
		expect(screen.getByText(/5 de enero/)).toBeInTheDocument();
		expect(bodies).toEqual([{ days: 7 }]);
	});
});
