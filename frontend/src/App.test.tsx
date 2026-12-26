import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import App from './App';
import { createStore } from '@/store';

const show = () =>
	render(
		<Provider store={createStore()}>
			<App />
		</Provider>,
	);

afterEach(() => window.history.replaceState(null, '', '/'));

it('cada pantalla empieza desde arriba', async () => {
	const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
	show();
	scroll.mockClear();

	await userEvent.click(screen.getAllByRole('link', { name: 'Ingresar' })[0]);

	expect(screen.getByRole('heading', { name: 'Ingreso' })).toBeInTheDocument();
	expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
});

it('un enlace a una sección la muestra al abrir la portada', () => {
	const shown: string[] = [];
	Element.prototype.scrollIntoView = function () {
		shown.push(this.id);
	};
	window.history.replaceState(null, '', '/#juegos');

	show();

	expect(shown).toEqual(['juegos']);
});
