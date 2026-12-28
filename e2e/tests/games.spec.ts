import { choose, credits, expect, test } from './support';

const GAMES = [
	{ name: 'Spin Wise', path: 'ruleta', pick: 'Número 17', button: /^Apostar/ },
	{ name: 'Dice Aware', path: 'dados', pick: 'La suma', button: /^Tirar/ },
	{ name: 'Slot Care', path: 'slot', pick: '10 créditos', button: /^Girar/ },
];

for (const { name, path, pick, button } of GAMES) {
	test(`${name}: el saldo y el historial cierran con el resultado`, async ({
		page,
		person,
	}) => {
		expect(person.firstName).toBe('Ana');
		await page.goto('/juegos');
		await page.getByRole('link', { name }).click();
		await expect(page).toHaveURL(new RegExp(`/juegos/${path}$`));
		const before = await credits(page);

		await choose(page, pick);
		await page.getByRole('button', { name: button }).click();
		const result = page.getByRole('region', { name: 'Resultado' });
		const outcome = result.getByText(/^(Ganaste|Perdiste) /);
		await expect(outcome).toBeVisible();
		const [verb, amount] = (await outcome.innerText()).split(' ');
		const net =
			Number(amount.replace(/\D/g, '')) * (verb === 'Ganaste' ? 1 : -1);

		await expect.poll(() => credits(page)).toBe(before + net);

		await page.getByRole('link', { name: 'Números' }).click();
		const play = page.getByRole('listitem').filter({ hasText: 'apostaste 10' });
		await expect(play).toHaveCount(1);
		await expect(play).toContainText(name);
	});
}
