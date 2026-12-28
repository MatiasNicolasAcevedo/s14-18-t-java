import type { Page } from '@playwright/test';
import { expect, expectGoodPage, test } from '../tests/support';

/** Lo propio de la demo. El resto de la app lo cubren las pruebas de tests/, que corren igual acá. */
test.use({ contextOptions: { reducedMotion: 'reduce' } });

async function enterAsMora(page: Page) {
	await page.getByRole('button', { name: 'Entrar como Mora' }).click();
	await expect(
		page.getByRole('heading', { level: 1, name: 'Hola, Mora' }),
	).toBeVisible();
}

test('se entra en un clic, el recorrido no tapa la app y nada sale del sitio', async ({
	page,
	baseURL,
}) => {
	const outside: string[] = [];
	page.on('request', request => {
		if (request.method() !== 'GET' || !request.url().startsWith(baseURL!))
			outside.push(`${request.method()} ${request.url()}`);
	});
	await page.goto('./');
	await expectGoodPage(page);
	await enterAsMora(page);
	const tour = page.getByRole('region', { name: 'Recorrido' });
	for (const [title, heading] of [
		['Todo a la vista', 'Hola, Mora'],
		['Primero, la cuenta', 'Spin Wise'],
		['Límites que se cumplen', 'Tus límites'],
		['Lo que pasó y lo esperable', 'Tus números'],
		['Nadie juega solo', 'Foro'],
	]) {
		await expect(tour.getByRole('heading', { name: title })).toBeFocused();
		await expect(
			page.getByRole('heading', { level: 1, name: heading }),
		).toBeVisible();
		await page.waitForLoadState('networkidle');
		await expectGoodPage(page);
		const last = title === 'Nadie juega solo';
		// Un clic de verdad: falla si algo tapa el botón
		await tour
			.getByRole('button', { name: last ? 'Terminar' : 'Seguir' })
			.click();
	}
	await expect(tour).toHaveCount(0);
	await expect(
		page.getByRole('button', { name: 'Ver el recorrido' }),
	).toBeFocused();
	expect(outside).toEqual([]);
});

test('lo jugado sigue al recargar, hasta reiniciar', async ({ page }) => {
	await page.goto('./');
	await enterAsMora(page);
	await page
		.getByRole('region', { name: 'Recorrido' })
		.getByRole('button', { name: 'Cerrar' })
		.click();
	await page.goto('limites');
	const maxBet = page.getByRole('region', { name: 'Apuesta máxima' });
	const slider = maxBet.getByRole('slider');
	await slider.fill('20');
	await maxBet.getByRole('button', { name: 'Bajar a 20 créditos' }).click();
	await expect(maxBet.getByText('Es tu límite actual.')).toBeVisible();
	await page.reload();
	await expect(slider).toHaveValue('20');

	await page.getByRole('button', { name: 'Reiniciar' }).click();

	await expect(
		page.getByRole('heading', { level: 1, name: /Jugá sabiendo/ }),
	).toBeVisible();
	await enterAsMora(page);
	await page.goto('limites');
	await expect(slider).toHaveValue('50');
});

test('soporte avisa que en la demo el mensaje no se envía', async ({
	page,
}) => {
	await page.goto('./');
	await enterAsMora(page);
	await page.goto('soporte');

	await expect(page.getByText('Tu mensaje no le llega a nadie.')).toBeVisible();
	await expectGoodPage(page);
});

test('cada pantalla se abre directo por su dirección', async ({
	page,
	request,
}) => {
	for (const path of ['', 'panel', 'juegos/ruleta', 'foro', 'foro/7'])
		expect((await request.get(path || './')).status(), path).toBe(200);

	await page.goto('./');
	await enterAsMora(page);
	await page.goto('foro/7');
	await expect(
		page.getByRole('heading', { level: 1, name: 'Presentate acá' }),
	).toBeVisible();
});
