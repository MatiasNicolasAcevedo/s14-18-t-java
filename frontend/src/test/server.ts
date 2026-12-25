import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { User } from '@/types/user';

export const API = 'http://api.test/v1/api';

export const ana: User = {
	idUser: 7,
	firstName: 'Ana',
	lastName: 'Prueba',
	email: 'ana@awaregaming.test',
	dni: '30111222',
	age: 30,
	credits: 1000,
	role: 'USER',
};

/** Error con el mismo formato que la API (docs/ARCHITECTURE.md, Errores). */
export const problem = (
	status: number,
	code: string,
	detail: string,
	errors?: Record<string, string>,
) =>
	HttpResponse.json(
		{ status, code, detail, ...(errors && { errors }) },
		{ status, headers: { 'Content-Type': 'application/problem+json' } },
	);

export const server = setupServer(
	http.get(`${API}/user`, () => HttpResponse.json(ana)),
);
