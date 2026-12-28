import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, expect, it } from 'vitest';
import App from '@/App';
import { createStore } from '@/store';
import { installDemoApi } from './api';
import { Demo } from './Demo';
import { DEMO_LOGIN } from './seed';

const realFetch = window.fetch;

beforeEach(() => {
	window.history.replaceState(null, '', '/');
	installDemoApi(import.meta.env.VITE_API_URL);
});

afterEach(() => {
	window.fetch = realFetch;
	window.history.replaceState(null, '', '/');
});

function renderDemo() {
	render(
		<Provider store={createStore()}>
			<App banner={<Demo />} />
		</Provider>,
	);
	return userEvent.setup();
}

const button = (name: string) => screen.getByRole('button', { name });

it('entra en un clic y recorre las cinco paradas', async () => {
	const user = renderDemo();

	await user.click(button('Entrar como Mora'));

	expect(await screen.findByText('Hola, Mora')).toBeInTheDocument();
	const tour = screen.getByRole('region', { name: 'Recorrido' });
	const heading = () => within(tour).getByRole('heading');
	expect(heading()).toHaveTextContent('Todo a la vista');
	expect(heading()).toHaveFocus();
	expect(tour).toHaveTextContent('1 de 5');

	for (const [path, title] of [
		['/juegos/ruleta', 'Primero, la cuenta'],
		['/limites', 'Límites que se cumplen'],
		['/estadisticas', 'Lo que pasó y lo esperable'],
		['/foro', 'Nadie juega solo'],
	]) {
		await user.click(button('Seguir'));
		expect(window.location.pathname).toBe(path);
		expect(heading()).toHaveTextContent(title);
		expect(heading()).toHaveFocus();
	}
	await user.click(button('Atrás'));
	expect(window.location.pathname).toBe('/estadisticas');
	await user.click(button('Seguir'));
	await user.click(button('Terminar'));

	expect(tour).not.toBeInTheDocument();
	expect(button('Ver el recorrido')).toHaveFocus();
});

it('si Mora cambió su contraseña, explica cómo recuperarla', async () => {
	const api = `${import.meta.env.VITE_API_URL}/api`;
	const send = (method: string, path: string, body: object, token = '') =>
		fetch(`${api}${path}`, {
			method,
			headers: { Authorization: `Bearer ${token}` },
			body: JSON.stringify(body),
		});
	const { data } = await (await send('POST', '/auth/login', DEMO_LOGIN)).json();
	await send(
		'PUT',
		'/user/1',
		{ password: 'Otra12345', currentPassword: DEMO_LOGIN.password },
		data.token,
	);
	const user = renderDemo();

	await user.click(button('Entrar como Mora'));

	expect(await screen.findByRole('alert')).toHaveTextContent(
		'Tocá «Reiniciar»',
	);
});
