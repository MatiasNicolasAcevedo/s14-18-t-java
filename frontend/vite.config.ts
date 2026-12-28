import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { demo } from './demo.vite';

export default defineConfig(({ mode }) => ({
	plugins: [react(), tailwindcss(), mode === 'demo' && demo()],
	resolve: {
		alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
	},
	test: {
		// Con el back compilando al lado, los tests de pantallas enteras tardan más
		testTimeout: 15_000,
		environment: 'jsdom',
		setupFiles: ['./src/test/setup.ts'],
		env: { VITE_API_URL: 'http://api.test/v1' },
		restoreMocks: true,
		coverage: {
			provider: 'v8',
			include: ['src/**/*.{ts,tsx}'],
			exclude: ['src/test/**', 'src/**/*.test.{ts,tsx}', 'src/main.tsx'],
			reporter: ['text', 'html', 'json-summary'],
			// Trinquete: nunca se baja (docs/TESTING.md §5)
			thresholds: { lines: 92 },
		},
	},
}));
