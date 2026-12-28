import { expect, test } from './support';

test('bajar un límite rige al jugar; subirlo espera', async ({
	page,
	person,
}) => {
	expect(person.token).toBeTruthy();
	await page.goto('/limites');
	const maxBet = page.getByRole('region', { name: 'Apuesta máxima' });

	await maxBet.getByRole('slider').fill('5');
	await maxBet.getByRole('button', { name: 'Bajar a 5 créditos' }).click();
	await expect(maxBet.getByText('Es tu límite actual.')).toBeVisible();

	await maxBet.getByRole('slider').fill('50');
	await maxBet.getByRole('button', { name: 'Subir a 50 créditos' }).click();
	await expect(maxBet.getByText(/Pasa a 50 créditos/)).toBeVisible();

	await page.goto('/juegos/slot');
	await expect(
		page.getByRole('button', { name: 'Girar por 5 créditos' }),
	).toBeEnabled();
	await expect(page.getByRole('radio', { name: '10 créditos' })).toHaveCount(0);
});

test('una pausa se confirma y no deja jugar', async ({ page, person }) => {
	expect(person.token).toBeTruthy();
	await page.goto('/limites');
	const start = page.getByRole('button', {
		name: 'Empezar una pausa de 1 día',
	});

	// El foco cae en la salida, y al salir vuelve al botón
	await start.click();
	await expect(page.getByRole('button', { name: 'Ahora no' })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(start).toBeFocused();

	await start.click();
	await page.getByRole('button', { name: 'Empezar la pausa' }).click();
	await expect(page.getByText('Estás en una pausa')).toBeVisible();

	await page.goto('/juegos/dados');
	await expect(page.getByText('Estás en una pausa')).toBeVisible();
	await expect(page.getByRole('button', { name: /^Tirar/ })).toBeDisabled();
});

test.describe('con otra pestaña', () => {
	test.use({ rejections: true });

	test('la API rechaza la jugada aunque la pantalla no se haya enterado', async ({
		page,
		person,
		request,
	}) => {
		await page.goto('/juegos/slot');
		const play = page.getByRole('button', { name: /^Girar/ });
		await expect(play).toBeEnabled();
		const pause = await request.post(
			`${process.env.E2E_API_URL ?? '/v1/api'}/limits/break`,
			{
				data: { days: 1 },
				headers: { Authorization: `Bearer ${person.token}` },
			},
		);
		expect(pause).toBeOK();

		await play.click();
		await expect(page.getByRole('alert')).toContainText('Estás en una pausa');
	});
});
