import { API, choose, expect, expectGoodPage, test } from './support';

// Acá se mira la pantalla quieta; las animaciones corren en games.spec.ts
test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('las pantallas públicas son accesibles y entran a lo ancho', async ({
	page,
}) => {
	for (const path of [
		'/',
		'/login',
		'/register',
		'/ayuda',
		'/condiciones',
		'/inventada',
	]) {
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await expectGoodPage(page);
	}
	await page.goto('/register');
	await page.getByRole('button', { name: 'Crear cuenta' }).click();
	await expect(page.getByLabel('Nombre')).toBeFocused();
	await expectGoodPage(page);
});

test('las pantallas con sesión son accesibles y entran a lo ancho', async ({
	page,
	person,
	request,
}) => {
	const created = await request.post(`${API}/posts`, {
		headers: { Authorization: `Bearer ${person.token}` },
		data: { title: 'Un tema', description: 'Texto', category: 'GAMES' },
	});
	const topic = `/foro/${(await created.json()).id}`;

	await page.goto('/juegos/ruleta');
	await choose(page, 'Número 17');
	await page.getByRole('button', { name: /^Apostar/ }).click();
	await expect(page.getByText(/^(Ganaste|Perdiste) /)).toBeVisible();
	await expectGoodPage(page);

	for (const path of [
		'/panel',
		'/juegos',
		'/juegos/dados',
		'/juegos/slot',
		'/estadisticas',
		'/limites',
		'/cuenta',
		'/foro',
		'/foro/nuevo',
		topic,
		`${topic}/editar`,
		'/soporte',
	]) {
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await page.waitForLoadState('networkidle');
		await expectGoodPage(page);
	}

	await page.goto('/limites');
	await page.getByRole('button', { name: /^Empezar una pausa/ }).click();
	await expect(page.getByRole('dialog')).toBeVisible();
	await expectGoodPage(page);
});
