import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin } from 'vite';

/** Pantallas que un sitio estático sirve con 200 al abrirlas o recargarlas. Las demás salen por 404.html. */
const PAGES = [
	'login',
	'register',
	'ayuda',
	'condiciones',
	'panel',
	'juegos',
	'juegos/ruleta',
	'juegos/dados',
	'juegos/slot',
	'estadisticas',
	'limites',
	'cuenta',
	'foro',
	'foro/nuevo',
	...[1, 2, 3, 4, 5, 6, 7].map(id => `foro/${id}`),
	'soporte',
];

/**
 * Demo online (`--mode demo`): la API la responde el navegador y el sitio son archivos, para GitHub Pages.
 * `DEMO_BASE` es la carpeta del sitio, con barra al principio y al final: en Pages, el nombre del repositorio.
 */
export const demo = (base = process.env.DEMO_BASE || '/demo/'): Plugin => ({
	name: 'aware-gaming-demo',

	config: () => ({
		base,
		define: {
			'import.meta.env.VITE_API_URL': JSON.stringify(`${base}demo-api/v1`),
		},
		build: { outDir: 'dist-demo' },
	}),

	async writeBundle({ dir }) {
		for (const page of ['404', ...PAGES]) {
			const file = path.join(dir!, `${page}.html`);
			await mkdir(path.dirname(file), { recursive: true });
			await copyFile(path.join(dir!, 'index.html'), file);
		}
	},
});
