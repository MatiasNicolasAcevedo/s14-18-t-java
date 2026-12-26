import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { API, server } from '@/test/server';

const open = async () => {
	const { user } = renderApp('/estadisticas', { token: 'vigente' });
	await screen.findByRole('heading', { name: 'Resultado' });
	return user;
};

describe('estadísticas', () => {
	it('muestra el resultado real junto al esperable', async () => {
		await open();

		expect(screen.getAllByText('−70')).toHaveLength(2);
		expect(screen.getAllByText('−30')).toHaveLength(2);
		expect(screen.getByText('200')).toBeInTheDocument();
	});

	it('el gráfico se recorre con las flechas y también se lee como tabla', async () => {
		const user = await open();
		const chart = within(
			screen.getByRole('group', { name: /Resultado por día/ }),
		);
		const first = chart.getByRole('button', {
			name: 'martes, 1 de diciembre: ganaste 30 en 40 jugadas',
		});

		await user.click(first);
		await user.keyboard('{ArrowRight}');

		expect(
			chart.getByRole('button', { name: /perdiste 100 en 60 jugadas/ }),
		).toHaveFocus();
		expect(screen.getByText('perdiste 100 en 60 jugadas')).toBeInTheDocument();
		expect(screen.getByText('Ver como tabla')).toBeInTheDocument();
	});

	it('cambia de 7 a 30 días', async () => {
		const user = await open();

		await user.click(screen.getByRole('radio', { name: '30 días' }));

		await waitFor(() =>
			expect(
				within(
					screen.getByRole('group', { name: /Resultado por día/ }),
				).getAllByRole('button'),
			).toHaveLength(30),
		);
	});

	it('las ganancias suben y las pérdidas bajan, cada una con su color', async () => {
		await open();
		const bar = (name: RegExp) =>
			screen.getByRole('button', { name }).firstElementChild as HTMLElement;

		// Entre +30 y −100, el cero queda al 23 % desde arriba
		const gain = bar(/ganaste 30/);
		expect(gain).toHaveClass('bg-gain');
		expect(parseFloat(gain.style.bottom)).toBeCloseTo(76.9, 1);
		expect(parseFloat(gain.style.height)).toBeCloseTo(23.1, 1);
		const loss = bar(/perdiste 100/);
		expect(loss).toHaveClass('bg-loss');
		expect(parseFloat(loss.style.top)).toBeCloseTo(23.1, 1);
		expect(parseFloat(loss.style.height)).toBeCloseTo(76.9, 1);
	});

	it('si falla el otro período lo dice, sin dejar los números del anterior', async () => {
		const user = await open();
		server.use(
			http.get(`${API}/stats`, () => HttpResponse.error(), { once: true }),
		);

		await user.click(screen.getByRole('radio', { name: '30 días' }));
		const retry = await screen.findByRole('button', { name: 'Reintentar' });
		expect(
			screen.queryByRole('heading', { name: 'Resultado' }),
		).not.toBeInTheDocument();

		await user.click(retry);
		expect(
			await screen.findByRole('heading', { name: 'Resultado' }),
		).toBeInTheDocument();
	});

	it('si falla el historial, se puede reintentar', async () => {
		server.use(
			http.get(`${API}/plays`, () => HttpResponse.error(), { once: true }),
		);
		const user = await open();

		await user.click(await screen.findByRole('button', { name: 'Reintentar' }));

		expect(await screen.findByText(/Todavía no jugaste/)).toBeInTheDocument();
	});

	it('traduce el ritmo a dinero por mes con el valor que se elija', async () => {
		const user = await open();
		const value = screen.getByLabelText('Pesos por crédito');

		await user.clear(value);
		await user.type(value, '10');

		// 1000 créditos en 7 días, por 365/12 días, a $ 10
		expect(screen.getByText(/43\.452/)).toBeInTheDocument();
		expect(screen.getByText(/1\.304/)).toBeInTheDocument();
	});

	it('el historial cuenta cada jugada y se pasa de página', async () => {
		const play = { id: 1, amount: 10, playedAt: '2026-12-25T15:00:00Z' };
		const pages = [
			[
				{
					...play,
					game: 'ROULETTE',
					bet: 'NUMBER:17',
					outcome: '17',
					payout: 360,
				},
				{
					...play,
					id: 2,
					game: 'ROULETTE',
					bet: 'COLOR',
					outcome: '0',
					payout: 0,
				},
				{
					...play,
					id: 3,
					game: 'DICE',
					bet: 'TOTAL:7',
					outcome: '3-4',
					payout: 50,
				},
				{
					...play,
					id: 4,
					game: 'DICE',
					bet: 'PAIR:2-5',
					outcome: '1-1',
					payout: 0,
				},
			],
			[
				{
					...play,
					id: 5,
					game: 'SLOT',
					bet: 'LINE',
					outcome: 'W-CHIP-HEART',
					payout: 0,
					playedAt: null,
				},
			],
		];
		server.use(
			http.get(`${API}/plays`, ({ request }) => {
				const page = Number(new URL(request.url).searchParams.get('page'));
				return HttpResponse.json({ plays: pages[page], page, totalPages: 2 });
			}),
		);
		const user = await open();

		expect(
			await screen.findByText('Número 17, salió el 17'),
		).toBeInTheDocument();
		expect(screen.getByText('+350')).toBeInTheDocument();
		expect(screen.getByText('Violeta, salió el 0')).toBeInTheDocument();
		expect(screen.getByText('Suma 7, salieron 3 y 4')).toBeInTheDocument();
		expect(screen.getByText('Dados 2 y 5, salieron 1 y 1')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Siguiente' }));
		expect(
			await screen.findByText('Salió W, ficha, corazón'),
		).toBeInTheDocument();
		expect(screen.getByText(/en 2024/)).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Anterior' }));
		expect(
			await screen.findByText('Número 17, salió el 17'),
		).toBeInTheDocument();
	});
});

it('el panel de una cuenta nueva invita a jugar en lugar de mostrar ceros', async () => {
	const empty = {
		minutes: 0,
		plays: 0,
		wagered: 0,
		paid: 0,
		net: 0,
		expectedNet: 0,
	};
	server.use(
		http.get(`${API}/stats`, () =>
			HttpResponse.json({
				total: empty,
				days: [{ date: '2026-12-25', totals: empty }],
				games: [],
			}),
		),
	);
	renderApp('/panel', { token: 'vigente' });

	expect(
		await screen.findByText(/No jugaste en los últimos/),
	).toBeInTheDocument();
	expect(screen.getByText('sin jugadas')).toBeInTheDocument();
});

it.each(['/limits', '/stats'])(
	'el panel avisa si falla %s y se puede reintentar',
	async path => {
		server.use(
			http.get(`${API}${path}`, () => HttpResponse.error(), { once: true }),
		);
		const { user } = renderApp('/panel', { token: 'vigente' });

		await user.click(await screen.findByRole('button', { name: 'Reintentar' }));

		expect(await screen.findByText('Perdido hoy')).toBeInTheDocument();
		expect(await screen.findByText('Tu semana')).toBeInTheDocument();
		expect(
			screen.queryByRole('button', { name: 'Reintentar' }),
		).not.toBeInTheDocument();
	},
);
