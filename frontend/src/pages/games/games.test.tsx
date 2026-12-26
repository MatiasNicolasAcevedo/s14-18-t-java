import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { ana, API, limits, problem, server } from '@/test/server';

/** Prepara la API para una jugada y guarda lo que se apostó. */
function answerPlay(path: string, answer: Record<string, unknown>) {
	const bets: unknown[] = [];
	let credits = ana.credits;
	server.use(
		http.get(`${API}/user`, () => HttpResponse.json({ ...ana, credits })),
		http.post(`${API}/game/${path}`, async ({ request }) => {
			bets.push(await request.json());
			credits = answer.newCredit as number;
			return HttpResponse.json(answer);
		}),
	);
	return bets;
}

const reject = (code: string, detail: string, availableAt?: string) =>
	server.use(
		http.post(`${API}/game/play-roulette`, () =>
			HttpResponse.json(
				{ status: 409, code, detail, availableAt },
				{ status: 409 },
			),
		),
	);

const open = async (path: string) => {
	const app = renderApp(path, { token: 'vigente' });
	await screen.findByRole('meter', { name: /Perdido hoy/ });
	return app;
};

const result = () => screen.getByRole('region', { name: 'Resultado' });

describe('ruleta', () => {
	it('muestra las cuentas antes de apostar y el resultado neto después', async () => {
		const bets = answerPlay('play-roulette', {
			result: 'WIN',
			winningNumber: 17,
			winningAmount: 360,
			numberColor: 'COLOR',
			newCredit: 1350,
		});
		const { user } = await open('/juegos/ruleta');
		expect(screen.getByRole('button', { name: /Apostar/ })).toBeDisabled();

		await user.click(screen.getByRole('radio', { name: 'Número 17' }));
		const panel = screen.getByRole('region', { name: 'Tu apuesta' });
		expect(await within(panel).findByText('2,7 %')).toBeInTheDocument();
		expect(within(panel).getByText('360')).toBeInTheDocument();
		await user.click(
			screen.getByRole('button', { name: 'Apostar 10 créditos' }),
		);

		expect(await screen.findByText('Ganaste 350')).toBeInTheDocument();
		expect(result()).toHaveTextContent('Salió el 17, violeta');
		expect(bets).toEqual([
			{ betTypeRoulette: 'NUMBER', betNumber: 17, betAmount: 10 },
		]);
		expect(await screen.findByText('1.350')).toBeInTheDocument();
	});

	it('las 13 apuestas se eligen y se juegan solo con el teclado', async () => {
		const bets = answerPlay('play-roulette', {
			result: 'LOSE',
			winningNumber: 0,
			winningAmount: 0,
			numberColor: 'WHITE',
			newCredit: 950,
		});
		const { user } = await open('/juegos/ruleta');
		const table = within(screen.getByRole('group', { name: 'A qué apostás' }));
		const first = table.getAllByRole('radio')[0];
		first.focus();
		await user.keyboard(' ');

		for (let i = 0; i < 13; i++) {
			const chosen = document.activeElement as HTMLElement;
			// De la apuesta al monto, y del monto al botón
			await user.tab();
			await user.tab();
			await user.keyboard('{Enter}');
			await waitFor(() => expect(bets).toHaveLength(i + 1));
			await screen.findByText('Perdiste 10');
			chosen.focus();
			await user.keyboard('{ArrowDown}');
		}

		const types = bets.map(
			bet => (bet as { betTypeRoulette: string }).betTypeRoulette,
		);
		expect(new Set(types).size).toBe(13);
		expect(bets.at(-1)).toMatchObject({
			betTypeRoulette: 'NUMBER',
			betNumber: 0,
		});
	});

	it('con el foco en el botón, cada Enter es una jugada', async () => {
		const bets = answerPlay('play-roulette', {
			result: 'LOSE',
			winningNumber: 0,
			winningAmount: 0,
			numberColor: 'WHITE',
			newCredit: 990,
		});
		const { user } = await open('/juegos/ruleta');
		await user.click(screen.getByRole('radio', { name: 'Par' }));
		await user.tab();
		await user.tab();

		for (const played of [1, 2, 3]) {
			await user.keyboard('{Enter}');
			await waitFor(() => expect(bets).toHaveLength(played));
			expect(
				await screen.findByRole('button', { name: /Apostar/ }),
			).toHaveFocus();
		}
	});

	it('dejar apretado Enter no encadena jugadas', async () => {
		const { user } = await open('/juegos/ruleta');
		await user.click(screen.getByRole('radio', { name: 'Par' }));
		const button = screen.getByRole('button', { name: /Apostar/ });
		await waitFor(() => expect(button).toBeEnabled());

		// El navegador hace clic solo si nadie frena la tecla
		expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(true);
		expect(fireEvent.keyDown(button, { key: 'Enter', repeat: true })).toBe(
			false,
		);
	});

	it.each([
		['INSUFFICIENT_CREDITS', 'No te alcanzan los créditos'],
		['BET_ABOVE_LIMIT', 'Pasa tu apuesta máxima'],
		['DAILY_LOSS_LIMIT', 'Pasa tu límite del día'],
		['SESSION_LIMIT', 'Hora de descansar'],
		['ON_BREAK', 'Estás en una pausa'],
	])('explica el rechazo %s y deja cambiar la apuesta', async (code, title) => {
		reject(code, 'Motivo de la API', '2030-01-05T15:00:00Z');
		const { user } = await open('/juegos/ruleta');

		await user.click(screen.getByRole('radio', { name: 'Violeta' }));
		await user.click(screen.getByRole('button', { name: /Apostar/ }));

		const alert = await screen.findByRole('alert');
		expect(alert).toHaveTextContent(title);
		expect(alert).toHaveTextContent('Motivo de la API');
		expect(alert).toHaveTextContent('5 de enero');
		expect(screen.getByRole('radio', { name: 'Blanco' })).toBeEnabled();
	});

	it('si se corta la conexión lo dice y se puede volver a probar', async () => {
		server.use(
			http.post(`${API}/game/play-roulette`, () => HttpResponse.error()),
		);
		const { user } = await open('/juegos/ruleta');

		await user.click(screen.getByRole('radio', { name: 'Par' }));
		await user.click(screen.getByRole('button', { name: /Apostar/ }));

		expect(await screen.findByRole('alert')).toHaveTextContent(
			/No pudimos conectarnos/,
		);
		expect(screen.getByRole('button', { name: /Apostar/ })).toBeEnabled();
	});
});

describe('límites en la mesa', () => {
	it.each(['/limits', '/game/odds'])(
		'si falla %s lo explica y se puede reintentar',
		async path => {
			server.use(
				http.get(`${API}${path}`, () => HttpResponse.error(), { once: true }),
			);
			const { user } = renderApp('/juegos/ruleta', { token: 'vigente' });
			const retry = await screen.findByRole('button', { name: 'Reintentar' });
			await user.click(screen.getByRole('radio', { name: 'Par' }));
			expect(screen.getByRole('button', { name: /Apostar/ })).toBeDisabled();
			expect(screen.queryByText(/Elegí una apuesta/)).not.toBeInTheDocument();

			await user.click(retry);

			await waitFor(() =>
				expect(screen.getByRole('button', { name: /Apostar/ })).toBeEnabled(),
			);
			expect(retry).not.toBeInTheDocument();
		},
	);

	it.each([
		['breakUntil', 'Estás en una pausa'],
		['restUntil', 'Hora de descansar'],
	])('con %s no se puede jugar', async (field, title) => {
		server.use(
			http.get(`${API}/limits`, () =>
				HttpResponse.json({ ...limits, [field]: '2030-01-05T15:00:00Z' }),
			),
		);
		renderApp('/juegos/slot', { token: 'vigente' });

		expect(await screen.findByText(title)).toBeInTheDocument();
		await screen.findByText('×150');
		expect(screen.getByRole('button', { name: /Girar/ })).toBeDisabled();
	});

	it('avisa cuando falta poco para el descanso y no ofrece más que la apuesta máxima', async () => {
		server.use(
			http.get(`${API}/limits`, () =>
				HttpResponse.json({
					...limits,
					sessionPlayed: 27,
					maxBet: { value: 8, next: null, nextAt: null },
				}),
			),
		);
		await open('/juegos/slot');

		expect(screen.getByText(/Te quedan 3 minutos/)).toBeInTheDocument();
		expect(
			screen
				.getAllByRole('radio')
				.map(radio => radio.getAttribute('aria-label')),
		).toEqual(['1 crédito', '5 créditos', '8 créditos']);
		expect(
			await screen.findByRole('button', { name: 'Girar por 8 créditos' }),
		).toBeEnabled();
	});
});

describe('dados', () => {
	it('apuesta a la suma, que paga según su probabilidad', async () => {
		const bets = answerPlay('play-dice', {
			result: 'WIN',
			dice1: 6,
			dice2: 6,
			totalDice: 12,
			winningAmount: 350,
			newCredit: 1340,
		});
		const { user } = await open('/juegos/dados');

		await user.click(
			await screen.findByRole('radio', { name: 'Suma 12, paga 35 veces' }),
		);
		await user.click(screen.getByRole('button', { name: /Tirar/ }));

		expect(await screen.findByText('Ganaste 340')).toBeInTheDocument();
		expect(result()).toHaveTextContent('Salieron 6 y 6: suman 12.');
		expect(bets).toEqual([{ betAmount: 10, betType: 'TOTAL', betDice1: 12 }]);
	});

	it('apuesta al valor de cada dado', async () => {
		const bets = answerPlay('play-dice', {
			result: 'LOSE',
			dice1: 5,
			dice2: 2,
			totalDice: 7,
			winningAmount: 0,
			newCredit: 990,
		});
		const { user } = await open('/juegos/dados');

		await user.click(screen.getByRole('radio', { name: 'Cada dado' }));
		await user.click(screen.getByRole('radio', { name: 'Primer dado: 2' }));
		await user.click(screen.getByRole('radio', { name: 'Segundo dado: 5' }));
		await user.click(await screen.findByRole('button', { name: /Tirar/ }));

		expect(await screen.findByText('Perdiste 10')).toBeInTheDocument();
		expect(bets).toEqual([
			{ betAmount: 10, betType: 'INDIVIDUAL', betDice1: 2, betDice2: 5 },
		]);
	});
});

describe('tragamonedas', () => {
	it('con animación, ni el aviso ni el saldo adelantan el resultado', async () => {
		vi.spyOn(window, 'matchMedia').mockImplementation(
			query => ({ matches: query.includes('no-preference') }) as MediaQueryList,
		);
		const bets = answerPlay('play-slot', {
			result: 'LOSE',
			reels: ['W', 'CHIP', 'STAR'],
			winningAmount: 0,
			newCredit: 975,
		});
		const { user } = await open('/juegos/slot');
		await user.click(screen.getByRole('radio', { name: '25 créditos' }));
		await user.click(
			await screen.findByRole('button', { name: 'Girar por 25 créditos' }),
		);

		expect(
			await screen.findByRole('img', { name: 'Rodillos girando' }),
		).toBeInTheDocument();
		const moving = screen.getByRole('button', { name: 'Girando…' });
		expect(moving).toHaveAttribute('aria-disabled', 'true');
		expect(moving).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(screen.queryByText('Perdiste 25')).not.toBeInTheDocument();
		expect(screen.getByText('1.000')).toBeInTheDocument();

		expect(
			await screen.findByText('Perdiste 25', {}, { timeout: 4000 }),
		).toBeInTheDocument();
		expect(await screen.findByText('975')).toBeInTheDocument();
		expect(
			screen.getByRole('img', { name: 'Rodillos: W, ficha, estrella' }),
		).toBeInTheDocument();
		expect(bets).toHaveLength(1);
	});

	it('muestra lo que paga cada símbolo y lo que salió', async () => {
		const bets = answerPlay('play-slot', {
			result: 'WIN',
			reels: ['HEART', 'HEART', 'HEART'],
			winningAmount: 40,
			newCredit: 1030,
		});
		const { user } = await open('/juegos/slot');
		expect(await screen.findByText('×150')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Girar/ }));

		expect(await screen.findByText('Ganaste 30')).toBeInTheDocument();
		expect(
			screen.getByRole('img', { name: 'Rodillos: corazón, corazón, corazón' }),
		).toBeInTheDocument();
		expect(bets).toEqual([{ betAmount: 10 }]);
	});
});

it('la lista de juegos dice cuánto se pierde en cada uno', async () => {
	await open('/juegos');

	expect(await screen.findByText('2,8 a 16,7')).toBeInTheDocument();
	expect(screen.getByRole('link', { name: 'Dice Aware' })).toHaveAttribute(
		'href',
		'/juegos/dados',
	);
});

it('sin permiso para jugar, la sesión vencida lleva al ingreso', async () => {
	server.use(
		http.post(`${API}/game/play-roulette`, () =>
			problem(401, 'UNAUTHENTICATED', 'Iniciá sesión para continuar'),
		),
	);
	const { user } = await open('/juegos/ruleta');

	await user.click(screen.getByRole('radio', { name: 'Violeta' }));
	await user.click(screen.getByRole('button', { name: /Apostar/ }));

	expect(await screen.findByText(/Tu sesión venció/)).toBeInTheDocument();
});
