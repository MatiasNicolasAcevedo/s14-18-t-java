// Sirve el build de la demo como GitHub Pages: bajo DEMO_BASE, /panel desde panel.html,
// y 404.html, con código 404, para lo que no existe. Uso: node pages-server.mjs [puerto]
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.DEMO_BASE || '/demo/'; // la misma que usó el build
const PORT = Number(process.argv[2] ?? 4173);
const DIST = fileURLToPath(new URL('../frontend/dist-demo/', import.meta.url));
const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.woff2': 'font/woff2',
};

const read = file => readFile(join(DIST, file)).catch(() => null);

createServer(async (request, response) => {
	const { pathname } = new URL(request.url, 'http://localhost');
	const file = pathname.startsWith(BASE)
		? normalize(decodeURIComponent(pathname.slice(BASE.length)))
		: '404.html';
	const send = (status, name, content) => {
		response.writeHead(status, {
			'Content-Type': TYPES[extname(name)] ?? 'application/octet-stream',
		});
		response.end(content);
	};
	for (const name of file === '.' ? ['index.html'] : [file, `${file}.html`]) {
		const content = name.startsWith('..') ? null : await read(name);
		if (content) return send(200, name, content);
	}
	return send(
		404,
		'404.html',
		(await read('404.html')) ?? 'Falta el build: npm run build:demo',
	);
}).listen(PORT, () => console.log(`Demo en http://localhost:${PORT}${BASE}`));
