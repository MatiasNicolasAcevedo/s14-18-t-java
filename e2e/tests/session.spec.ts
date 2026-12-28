import { expect, newPerson, PASSWORD, test } from './support';

test('crear una cuenta, salir y volver a entrar', async ({ page }) => {
	const person = newPerson('Lucía');
	await page.goto('/');
	await page.getByRole('link', { name: 'Crear cuenta' }).first().click();

	await page.getByLabel('Nombre').fill(person.firstName);
	await page.getByLabel('Apellido').fill(person.lastName);
	await page.getByLabel('Email').fill(person.email);
	await page.getByLabel('DNI').fill(person.dni);
	await page.getByLabel('Fecha de nacimiento').fill('1995-04-12');
	await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD);
	await page.getByLabel('Repetir contraseña').fill(PASSWORD);
	await page.getByLabel('Acepto las condiciones de uso').check();
	await page.getByRole('button', { name: 'Crear cuenta' }).click();
	await expect(
		page.getByRole('heading', { name: 'Hola, Lucía' }),
	).toBeVisible();

	await page.getByRole('link', { name: 'Tu cuenta' }).click();
	await page.getByRole('button', { name: 'Cerrar sesión' }).click();
	await page.goto('/panel');
	await expect(page).toHaveURL(/\/login$/);

	await page.getByLabel('Email').fill(person.email);
	await page.getByLabel('Contraseña').fill(PASSWORD);
	await page.getByRole('button', { name: 'Iniciar sesión' }).click();
	await expect(
		page.getByRole('heading', { name: 'Hola, Lucía' }),
	).toBeVisible();

	// La sesión sobrevive a recargar
	await page.reload();
	await expect(
		page.getByRole('heading', { name: 'Hola, Lucía' }),
	).toBeVisible();
});

test.describe('rechazos', () => {
	test.use({ rejections: true });

	test('con la contraseña equivocada no se entra', async ({
		page,
		register,
	}) => {
		const { email } = await register();
		await page.goto('/login');
		await page.getByLabel('Email').fill(email);
		await page.getByLabel('Contraseña').fill('Equivocada1');
		await page.getByRole('button', { name: 'Iniciar sesión' }).click();

		await expect(page.getByRole('alert')).not.toBeEmpty();
		await expect(page).toHaveURL(/\/login$/);
	});

	test('una sesión vencida vuelve al ingreso y dice por qué', async ({
		page,
		person,
	}) => {
		expect(person.token).toBeTruthy();
		await page.evaluate(() =>
			localStorage.setItem('token_awaregaming_v1', 'no-vale'),
		);
		await page.goto('/panel');
		await expect(
			page.getByText('Tu sesión venció. Ingresá de nuevo.'),
		).toBeVisible();
	});
});
