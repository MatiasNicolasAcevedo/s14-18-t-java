import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './server';

// Como si la persona pidiera menos movimiento: las jugadas muestran su resultado sin esperar la animación
window.matchMedia = query =>
	Object.assign(new EventTarget(), {
		matches: query.includes('reduce)'),
	}) as MediaQueryList;

// Un pedido sin respuesta preparada hace fallar el test: así se nota una ruta equivocada
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
	cleanup();
	server.resetHandlers();
	localStorage.clear();
});

afterAll(() => server.close());

// jsdom no abre ventanas <dialog>: alcanza con marcarlas abiertas o cerradas
HTMLDialogElement.prototype.showModal = function () {
	this.open = true;
};
HTMLDialogElement.prototype.close = function () {
	this.open = false;
};
