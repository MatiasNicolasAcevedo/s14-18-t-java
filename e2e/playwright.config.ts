import { defineConfig, devices } from '@playwright/test';

const chrome = { ...devices['Desktop Chrome'], deviceScaleFactor: 1 };

export default defineConfig({
	testDir: './tests',
	forbidOnly: Boolean(process.env.CI),
	// Sin reintentos: un test que pasa al segundo intento esconde una falla
	retries: 0,
	workers: 2,
	fullyParallel: true,
	timeout: 60_000,
	expect: { timeout: 10_000 },
	reporter: [['list'], ['html', { open: 'never' }]],
	use: {
		// El compose de producción que levanta scripts/e2e.sh. Contra scripts/dev.sh:
		// E2E_BASE_URL=http://localhost:5173 E2E_API_URL=http://localhost:8080/v1/api
		baseURL: `${process.env.E2E_BASE_URL ?? 'http://localhost:8090'}/`,
		locale: 'es-AR',
		timezoneId: 'America/Argentina/Buenos_Aires',
		screenshot: 'only-on-failure',
		trace: 'retain-on-failure',
	},
	projects: [
		{
			name: 'desktop',
			use: { ...chrome, viewport: { width: 1280, height: 800 } },
		},
		{
			name: 'mobile',
			use: {
				...chrome,
				viewport: { width: 375, height: 812 },
				isMobile: true,
				hasTouch: true,
			},
		},
	],
});
