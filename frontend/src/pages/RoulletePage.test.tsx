import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { ana, API, server } from '@/test/server';

it('apuesta a un número y muestra el resultado con los créditos al día', async () => {
	let credits = 1000;
	let body: unknown;
	server.use(
		http.get(`${API}/user`, () => HttpResponse.json({ ...ana, credits })),
		http.post(`${API}/game/play-roulette`, async ({ request }) => {
			body = await request.json();
			credits = 1350;
			return HttpResponse.json({
				result: 'WIN',
				winningNumber: 17,
				winningAmount: 350,
				numberColor: 'WHITE',
				newCredit: credits,
			});
		}),
	);
	const { user } = renderApp('/dashboard/roullete', { token: 'vigente' });

	await user.click(await screen.findByText('17'));
	await user.click(screen.getByText('10 créditos'));
	await user.click(screen.getByRole('button', { name: 'Apostar' }));

	expect(await screen.findByText('Has ganado!')).toBeInTheDocument();
	expect(body).toEqual({
		betTypeRoulette: 'NUMBER',
		betAmount: 10,
		betNumber: 17,
	});
	await user.click(screen.getByRole('button', { name: /apostar|jugar/i }));
	expect(await screen.findAllByText('1350')).not.toHaveLength(0);
});
