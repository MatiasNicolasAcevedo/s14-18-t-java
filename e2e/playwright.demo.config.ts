import { defineConfig } from '@playwright/test';
import base from './playwright.config';
import type { Options } from './tests/support';

const folder = process.env.DEMO_BASE || '/demo/';
// Las pruebas le hablan a la API simulada
process.env.E2E_API_URL = `${folder}demo-api/v1/api`;

/** La demo online (`npm run build:demo` en frontend/), servida como GitHub Pages: las mismas pruebas y las propias. */
export default defineConfig<Options>({
	...base,
	testDir: '.',
	testMatch: ['tests/*.spec.ts', 'demo-tests/*.spec.ts'],
	use: {
		...base.use,
		baseURL: `http://localhost:4173${folder}`,
		staticSite: true,
	},
	webServer: { command: 'node pages-server.mjs 4173', port: 4173 },
});
