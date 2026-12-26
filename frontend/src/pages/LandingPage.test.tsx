import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';

describe('portada', () => {
	it('calcula lo que cuesta un mes según el juego y el ritmo', async () => {
		const { user } = renderApp('/');
		const cost = screen.getByText(/Jugar así un mes/);

		// 10 créditos × 100 por semana × 52/12 semanas = 4333; la ruleta se queda con 1 de cada 37
		expect(cost).toHaveTextContent('117 créditos');

		await user.click(screen.getByRole('radio', { name: 'Dados' }));
		expect(cost).toHaveTextContent('722 créditos');

		fireEvent.change(screen.getByLabelText('Créditos por apuesta'), {
			target: { value: '20' },
		});
		expect(cost).toHaveTextContent('1.444 créditos');
		expect(screen.getByText(/16,7 %/)).toBeInTheDocument();
	});

	it('lleva al registro, y desde ahí a las condiciones de uso', async () => {
		const { user } = renderApp('/');

		await user.click(screen.getAllByRole('link', { name: 'Crear cuenta' })[0]);

		expect(
			screen.getByRole('heading', { name: 'Registro' }),
		).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'leerlas' })).toHaveAttribute(
			'href',
			'/condiciones',
		);
	});

	it('las condiciones se leen con y sin sesión', () => {
		renderApp('/condiciones', { token: 'vigente' });

		expect(
			screen.getByRole('heading', { name: 'Condiciones de uso' }),
		).toBeInTheDocument();
	});
});
