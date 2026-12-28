import { API, expect, signInAs, test } from './support';

test('un tema se publica, se comenta y se borra', async ({
	page,
	person,
	request,
}) => {
	const title = `Tema de prueba ${person.email}`;
	await page.goto('/foro');
	await page.getByRole('link', { name: 'Publicar un tema' }).click();
	await page.getByLabel('Título').fill(title);
	await page.getByLabel('Texto').fill('Primera línea\nSegunda línea');
	await page.getByRole('button', { name: 'Publicar' }).click();
	await expect(
		page.getByRole('heading', { level: 1, name: title }),
	).toBeVisible();

	await page.getByLabel('Tu comentario').fill('Un comentario');
	await page.getByRole('button', { name: 'Comentar' }).click();
	const comments = page.getByRole('heading', { name: /^Comentarios/ });
	await expect(comments).toHaveText('Comentarios (1)');

	// Al borrar, el foco no se pierde (jsdom no alcanza a probarlo)
	await page
		.getByRole('listitem')
		.getByRole('button', { name: 'Borrar' })
		.click();
	await page
		.getByRole('dialog')
		.getByRole('button', { name: 'Borrar' })
		.click();
	await expect(comments).toHaveText('Comentarios (0)');
	await expect(comments).toBeFocused();

	const id = page.url().split('/').at(-1);
	await page.getByRole('button', { name: 'Borrar' }).click();
	await page
		.getByRole('dialog')
		.getByRole('button', { name: 'Borrar' })
		.click();
	await expect(page).toHaveURL(/\/foro$/);
	// Que no esté en la lista no alcanza: puede no haber cargado
	const deleted = await request.get(`${API}/posts/${id}`, {
		headers: { Authorization: `Bearer ${person.token}` },
	});
	expect(deleted.status()).toBe(404);
});

test('lo ajeno se lee y se le da me gusta, pero no se toca', async ({
	page,
	person,
	register,
}) => {
	const title = `Tema ajeno ${person.email}`;
	await page.goto('/foro/nuevo');
	await page.getByLabel('Título').fill(title);
	await page.getByLabel('Texto').fill('<b>Esto es texto</b>');
	await page.getByRole('button', { name: 'Publicar' }).click();
	await expect(
		page.getByRole('heading', { level: 1, name: title }),
	).toBeVisible();
	const url = page.url();

	await signInAs(page, await register('Beto'));
	await page.goto(url);
	await expect(page.getByText('<b>Esto es texto</b>')).toBeVisible();
	await page.getByRole('button', { name: 'Me gusta · 0' }).click();
	await expect(
		page.getByRole('button', { name: 'Me gusta · 1' }),
	).toHaveAttribute('aria-pressed', 'true');
	await expect(page.getByRole('link', { name: 'Editar' })).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Borrar' })).toHaveCount(0);
});

test('un mensaje a soporte llega, aun sin correo configurado', async ({
	page,
	person,
}) => {
	await page.goto('/soporte');
	await expect(page.getByText(person.email)).toBeVisible();
	await page.getByLabel('Asunto').fill('Mi cuenta');
	await page.getByRole('textbox', { name: 'Mensaje' }).fill('Una consulta');
	await page.getByRole('button', { name: 'Enviar mensaje' }).click();
	await expect(page.getByText('Recibimos tu mensaje.')).toBeVisible();
});
