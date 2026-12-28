import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page, test as base } from '@playwright/test';

/** Dónde está la API. Por defecto, en el mismo sitio, como en producción. */
const API = process.env.E2E_API_URL ?? '/v1/api';
const TOKEN_KEY = 'token_awaregaming_v1';

export const PASSWORD = 'Prueba1234';

export interface Person {
	firstName: string;
	email: string;
	token: string;
}

let created = 0;

/** Datos de una persona que no existe en ninguna otra prueba. */
export function newPerson(firstName = 'Ana') {
	const { workerIndex } = test.info();
	const id = `${Date.now()}${workerIndex}${created++}`;
	return {
		firstName,
		lastName: 'Prueba',
		dni: id,
		email: `e2e-${id}@awaregaming.local`,
		password: PASSWORD,
	};
}

interface Answer {
	status: number;
	body: any;
}

type Call = (
	method: string,
	path: string,
	options?: { token?: string; body?: object },
) => Promise<Answer>;

export interface Options {
	/** En un sitio de archivos, como GitHub Pages: una pantalla sin archivo propio llega con 404 y se ve igual. */
	staticSite: boolean;
}

interface Fixtures {
	/** Si la prueba provoca rechazos de la API: el navegador los anota como errores en la consola. */
	rejections: boolean;
	noConsoleErrors: void;
	/** Un pedido directo a la API. */
	api: Call;
	/** Crea una cuenta por la API. */
	register: (firstName?: string) => Promise<Person>;
	/** Una persona nueva, con la sesión ya iniciada en `page`. */
	person: Person;
}

export const test = base.extend<Fixtures & Options>({
	staticSite: [false, { option: true }],
	rejections: [false, { option: true }],

	// Todas las pruebas fallan si la consola tiene errores: ahí se ve, por ejemplo, un archivo que la CSP bloquea
	noConsoleErrors: [
		async ({ page, rejections, staticSite }, use) => {
			const errors: string[] = [];
			page.on('pageerror', error => errors.push(error.message));
			page.on('console', message => {
				if (message.type() !== 'error') return;
				if (rejections && /status of 4\d\d/.test(message.text())) return;
				if (
					staticSite &&
					/status of 404/.test(message.text()) &&
					!/\.\w+$/.test(message.location().url)
				)
					return;
				errors.push(message.text());
			});
			await use();
			expect(errors).toEqual([]);
		},
		{ auto: true },
	],

	api: async ({ page }, use) => {
		await use(async (method, path, { token, body } = {}) => {
			// Desde la página: así también lo contesta la API simulada de la demo
			if (page.url() === 'about:blank') await page.goto('condiciones');
			// En la demo, la API está lista recién cuando la app se dibujó
			await page.getByRole('main').waitFor();
			return page.evaluate(
				async ([url, method, token, body]) => {
					const response = await fetch(url!, {
						method: method!,
						headers: {
							...(token && { Authorization: `Bearer ${token}` }),
							...(body && { 'Content-Type': 'application/json' }),
						},
						body,
					});
					const text = await response.text();
					return {
						status: response.status,
						body: text ? JSON.parse(text) : undefined,
					};
				},
				[API + path, method, token, body && JSON.stringify(body)],
			);
		});
	},

	register: async ({ api }, use) => {
		await use(async firstName => {
			const person = newPerson(firstName);
			const { status, body } = await api('POST', '/auth/register', {
				body: { ...person, age: 30 },
			});
			expect(status, JSON.stringify(body)).toBe(200);
			return { ...person, token: body.data.token };
		});
	},

	person: async ({ page, register }, use) => {
		const person = await register();
		await signInAs(page, person);
		await use(person);
	},
});

/** Deja la sesión iniciada sin pasar por el formulario, que tiene su propia prueba. */
export async function signInAs(page: Page, { token }: Person) {
	await page.goto('condiciones');
	await page.evaluate(
		([key, value]) => localStorage.setItem(key, value),
		[TOKEN_KEY, token],
	);
}

/** Créditos que muestra el encabezado. */
export async function credits(page: Page) {
	const text = await page
		.getByRole('banner')
		.getByText(/créditos/)
		.locator('..')
		.innerText();
	return Number(text.replace(/\D/g, ''));
}

/** Elige una opción tocando su etiqueta, como una persona: el control en sí no se ve. */
export const choose = (page: Page, name: string) =>
	page
		.locator('label')
		.filter({ has: page.getByRole('radio', { name, exact: true }) })
		.click();

/** Sin fallas graves de accesibilidad (WCAG 2.1 A y AA, con contraste) y sin desplazamiento horizontal. */
export async function expectGoodPage(page: Page) {
	// Durante una animación de entrada el contraste todavía no es el final
	await page.evaluate(() =>
		Promise.all(
			document
				.getAnimations()
				.map(animation => animation.finished.catch(() => {})),
		),
	);
	const { violations } = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
		.analyze();
	expect
		.soft(
			violations
				.filter(({ impact }) => impact === 'critical' || impact === 'serious')
				.map(
					({ id, nodes }) =>
						`${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`,
				),
			page.url(),
		)
		.toEqual([]);
	expect
		.soft(
			await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth,
			),
			`scroll horizontal en ${page.url()}`,
		)
		.toBeLessThanOrEqual(0);
}

export { expect };
