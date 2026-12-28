import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './server';

// Como si la persona pidiera menos movimiento: las jugadas muestran su resultado sin esperar la animación
window.matchMedia = query =>
	Object.assign(new EventTarget(), {
		matches: query.includes('reduce)'),
	}) as MediaQueryList;

// Las pantallas se cargan al abrirlas: con la máquina ocupada, la primera puede tardar más de un segundo
configure({ asyncUtilTimeout: 4000 });

// Un pedido sin respuesta preparada hace fallar el test: así se nota una ruta equivocada
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
	cleanup();
	server.resetHandlers();
	localStorage.clear();
});

afterAll(() => server.close());

// jsdom no abre ventanas <dialog>: alcanza con marcarlas y llevar el foco al primer botón
HTMLDialogElement.prototype.showModal = function () {
	this.open = true;
	this.querySelector('button')?.focus();
};
// Como en el navegador, lo que está detrás de la ventana no recibe el foco
const focus = HTMLElement.prototype.focus;
HTMLElement.prototype.focus = function (options) {
	const dialog = document.querySelector('dialog[open]');
	if (!dialog || dialog.contains(this)) focus.call(this, options);
};
HTMLDialogElement.prototype.close = function () {
	this.open = false;
};
