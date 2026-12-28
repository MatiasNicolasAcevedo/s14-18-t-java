import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { ana, API, problem, server } from '@/test/server';
import type { Comment, Post, PostDraft } from '@/types/forum';

const mine = { id: ana.idUser, name: 'Ana Prueba' };
const other = { id: 2, name: 'Teo Ledesma' };

let posts: Post[];
let comments: Comment[];
let asked: string[];

/** Foro que recuerda lo que se publica, cambia y borra. */
beforeEach(() => {
	asked = [];
	posts = [
		{
			id: 1,
			title: 'Mi tema',
			description: 'Lo escribí yo',
			category: 'WELLBEING',
			author: mine,
			createdAt: '2026-12-20T15:00:00Z',
			edited: false,
			comments: 2,
			likes: 3,
			liked: false,
		},
		{
			id: 2,
			title: 'El tema de Teo',
			description: 'Lo escribió Teo',
			category: 'GAMES',
			author: other,
			createdAt: '2026-12-19T15:00:00Z',
			edited: true,
			comments: 0,
			likes: 0,
			liked: false,
		},
	];
	comments = [
		{
			id: 10,
			comment: 'Uno mío',
			author: mine,
			createdAt: '2026-12-21T15:00:00Z',
			edited: false,
		},
		{
			id: 11,
			comment: 'Uno de Teo',
			author: other,
			createdAt: '2026-12-21T16:00:00Z',
			edited: false,
		},
	];
	const find = (id: unknown) => posts.find(post => post.id === Number(id));
	server.use(
		http.get(`${API}/posts`, ({ request }) => {
			const { search, searchParams } = new URL(request.url);
			asked.push(search);
			const category = searchParams.get('category');
			return HttpResponse.json({
				posts: posts.filter(post => !category || post.category === category),
				page: Number(searchParams.get('page')),
				totalPages: category ? 1 : 2,
			});
		}),
		http.get(`${API}/posts/:id`, ({ params }) => {
			const post = find(params.id);
			return post
				? HttpResponse.json(post)
				: problem(404, 'NOT_FOUND', 'No encontramos ese tema');
		}),
		http.post(`${API}/posts`, async ({ request }) => {
			const draft = (await request.json()) as PostDraft;
			posts.push({ ...posts[0], id: 3, ...draft });
			return HttpResponse.json(find(3), { status: 201 });
		}),
		http.put(`${API}/posts/:id`, async ({ request, params }) => {
			Object.assign(find(params.id)!, await request.json());
			return HttpResponse.json(find(params.id));
		}),
		http.delete(`${API}/posts/:id`, ({ params }) => {
			posts = posts.filter(post => post.id !== Number(params.id));
			return new HttpResponse(null, { status: 204 });
		}),
		...(['put', 'delete'] as const).map(method =>
			http[method](`${API}/posts/:id/like`, ({ params }) => {
				const post = find(params.id)!;
				post.liked = method === 'put';
				post.likes += post.liked ? 1 : -1;
				return new HttpResponse(null, { status: 204 });
			}),
		),
		http.get(`${API}/posts/:id/comments`, () => HttpResponse.json(comments)),
		http.post(`${API}/posts/:id/comments`, async ({ request }) => {
			const body = (await request.json()) as { comment: string };
			comments = [...comments, { ...comments[0], id: 12, ...body }];
			return HttpResponse.json(comments[2], { status: 201 });
		}),
		http.put(`${API}/comments/:id`, async ({ request, params }) => {
			const body = (await request.json()) as { comment: string };
			comments = comments.map(comment =>
				comment.id === Number(params.id) ? { ...comment, ...body } : comment,
			);
			return HttpResponse.json(comments[0]);
		}),
		http.delete(`${API}/comments/:id`, ({ params }) => {
			comments = comments.filter(({ id }) => id !== Number(params.id));
			return new HttpResponse(null, { status: 204 });
		}),
	);
});

const open = (path: string) => renderApp(path, { token: 'vigente' });

const commentItem = async (text: string) =>
	within((await screen.findByText(text)).closest('li')!);

describe('lista de temas', () => {
	it('una página de más lleva a la última', async () => {
		open('/foro?pagina=99');

		expect(await screen.findByText('2 de 2')).toBeInTheDocument();
	});

	it('una categoría inventada muestra todos los temas', async () => {
		open('/foro?categoria=toString');

		await screen.findByRole('link', { name: 'El tema de Teo' });
		expect(screen.getByRole('radio', { name: 'Todo' })).toBeChecked();
	});

	it('filtra por categoría', async () => {
		const { user } = open('/foro');
		await screen.findByRole('link', { name: 'El tema de Teo' });

		await user.click(screen.getByRole('radio', { name: 'Bienestar' }));

		await waitFor(() =>
			expect(
				screen.queryByRole('link', { name: 'El tema de Teo' }),
			).not.toBeInTheDocument(),
		);
		expect(screen.getByRole('link', { name: 'Mi tema' })).toBeInTheDocument();
	});

	it('la dirección guarda el filtro, para volver a la misma lista', async () => {
		open('/foro?categoria=WELLBEING');

		expect(
			await screen.findByRole('radio', { name: 'Bienestar' }),
		).toBeChecked();
		await screen.findByRole('link', { name: 'Mi tema' });
		expect(
			screen.queryByRole('link', { name: 'El tema de Teo' }),
		).not.toBeInTheDocument();
	});

	it('pasa de página', async () => {
		const { user } = open('/foro');

		await user.click(await screen.findByRole('button', { name: 'Siguiente' }));

		expect(await screen.findByText('2 de 2')).toBeInTheDocument();
		expect(asked.at(-1)).toBe('?page=1');
	});

	it('una categoría sin temas invita a publicar', async () => {
		open('/foro?categoria=COMMUNITY');

		expect(await screen.findByText(/Todavía no hay temas/)).toBeInTheDocument();
	});
});

describe('un tema', () => {
	it('se publica con su categoría y se abre', async () => {
		const { user } = open('/foro/nuevo');
		const publish = await screen.findByRole('button', { name: 'Publicar' });

		await user.type(screen.getByLabelText('Título'), '   ');
		await user.click(publish);
		expect(screen.getByText('Escribí un título')).toBeInTheDocument();
		expect(screen.getByLabelText('Título')).toHaveFocus();

		await user.type(screen.getByLabelText('Título'), 'Hola a todos');
		await user.click(publish);
		expect(screen.getByLabelText('Texto')).toHaveFocus();
		await user.type(screen.getByLabelText('Texto'), 'Soy nueva acá');
		await user.click(screen.getByRole('radio', { name: 'Juegos' }));
		await user.click(publish);

		expect(
			await screen.findByRole('heading', { level: 1, name: 'Hola a todos' }),
		).toBeInTheDocument();
		expect(posts[2]).toMatchObject({
			title: 'Hola a todos',
			description: 'Soy nueva acá',
			category: 'GAMES',
		});
	});

	it('si la API lo rechaza, no se pierde lo escrito', async () => {
		server.use(
			http.post(`${API}/posts`, () =>
				problem(400, 'INVALID_REQUEST', 'Revisá los datos enviados', {
					title: 'Usá hasta 120 caracteres',
				}),
			),
		);
		const { user } = open('/foro/nuevo');
		await user.type(await screen.findByLabelText('Título'), 'Largo');
		await user.type(screen.getByLabelText('Texto'), 'Un texto');
		await user.click(screen.getByRole('button', { name: 'Publicar' }));

		expect(
			await screen.findByText('Usá hasta 120 caracteres'),
		).toBeInTheDocument();
		expect(screen.getByLabelText('Texto')).toHaveValue('Un texto');
	});

	it('propio, se edita y se borra con confirmación', async () => {
		const { user } = open('/foro/1');
		await user.click(await screen.findByRole('link', { name: 'Editar' }));
		const title = await screen.findByLabelText('Título');
		await user.clear(title);
		await user.type(title, 'Mi tema corregido');
		await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
		await screen.findByRole('heading', { level: 1, name: 'Mi tema corregido' });

		await user.click(screen.getAllByRole('button', { name: 'Borrar' })[0]);
		await user.click(
			within(screen.getByRole('dialog')).getByRole('button', {
				name: 'Borrar',
			}),
		);

		expect(
			await screen.findByRole('link', { name: 'El tema de Teo' }),
		).toBeInTheDocument();
		await waitFor(() =>
			expect(
				screen.queryByRole('link', { name: 'Mi tema corregido' }),
			).not.toBeInTheDocument(),
		);
	});

	it('ajeno, no se puede cambiar ni borrar', async () => {
		comments = [];
		open('/foro/2');
		await screen.findByRole('heading', { level: 1, name: 'El tema de Teo' });
		expect(
			screen.queryByRole('link', { name: 'Editar' }),
		).not.toBeInTheDocument();
		expect(
			screen.queryByRole('button', { name: 'Borrar' }),
		).not.toBeInTheDocument();
	});

	it('ajeno, el equipo puede borrarlo pero no cambiarlo', async () => {
		comments = [];
		server.use(
			http.get(`${API}/user`, () =>
				HttpResponse.json({ ...ana, role: 'ADMIN' }),
			),
		);
		open('/foro/2');
		expect(
			await screen.findByRole('button', { name: 'Borrar' }),
		).toBeInTheDocument();
		expect(
			screen.queryByRole('link', { name: 'Editar' }),
		).not.toBeInTheDocument();
	});

	it('me gusta va y viene', async () => {
		const { user } = open('/foro/1');
		const like = await screen.findByRole('button', { name: 'Me gusta · 3' });
		expect(like).toHaveAttribute('aria-pressed', 'false');

		await user.click(like);
		await waitFor(() => expect(like).toHaveAccessibleName('Me gusta · 4'));
		expect(like).toHaveAttribute('aria-pressed', 'true');

		await user.click(like);
		await waitFor(() => expect(like).toHaveAccessibleName('Me gusta · 3'));
	});

	it('si falla el me gusta, avisa', async () => {
		server.use(
			http.put(`${API}/posts/:id/like`, () =>
				problem(500, 'INTERNAL_ERROR', 'No pudimos completar el pedido'),
			),
		);
		const { user } = open('/foro/1');
		await user.click(
			await screen.findByRole('button', { name: 'Me gusta · 3' }),
		);

		expect(
			await screen.findByText('No pudimos completar el pedido'),
		).toBeInTheDocument();
	});

	it.each(['/foro/99', '/foro/abc'])('%s no existe y lo dice', async path => {
		open(path);

		expect(
			await screen.findByText('No encontramos ese tema'),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: 'Todos los temas' }),
		).toHaveAttribute('href', '/foro');
	});
});

describe('comentarios', () => {
	it('se agregan', async () => {
		const { user } = open('/foro/1');
		const box = await screen.findByLabelText('Tu comentario');
		const send = screen.getByRole('button', { name: 'Comentar' });

		await user.click(send);
		expect(screen.getByText('Escribí un comentario')).toBeInTheDocument();
		await user.type(box, 'Gracias');
		await user.click(send);

		expect(await screen.findByText('Gracias')).toBeInTheDocument();
		await waitFor(() => expect(box).toHaveValue(''));
		expect(
			screen.getByRole('heading', { name: 'Comentarios (3)' }),
		).toBeInTheDocument();
	});

	it('los propios se editan y se borran; los ajenos no', async () => {
		const { user } = open('/foro/1');
		expect(
			(await commentItem('Uno de Teo')).queryByRole('button'),
		).not.toBeInTheDocument();

		await user.click(
			(await commentItem('Uno mío')).getByRole('button', { name: 'Editar' }),
		);
		const box = screen.getByLabelText('Editar comentario');
		expect(box).toHaveFocus();
		await user.clear(box);
		await user.type(box, 'Corregido');
		await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

		await user.click(
			(await commentItem('Corregido')).getByRole('button', { name: 'Borrar' }),
		);
		await user.click(
			within(screen.getByRole('dialog')).getByRole('button', {
				name: 'Borrar',
			}),
		);
		await waitFor(() =>
			expect(screen.queryByText('Corregido')).not.toBeInTheDocument(),
		);
		expect(
			await screen.findByRole('heading', { name: 'Comentarios (1)' }),
		).toHaveFocus();
	});

	it('si no se pudo guardar, conserva el texto', async () => {
		server.use(
			http.post(`${API}/posts/:id/comments`, () => HttpResponse.error()),
		);
		const { user } = open('/foro/1');
		const box = await screen.findByLabelText('Tu comentario');

		await user.type(box, 'Gracias');
		await user.click(screen.getByRole('button', { name: 'Comentar' }));

		expect(
			await screen.findByText(/No pudimos conectarnos/),
		).toBeInTheDocument();
		expect(box).toHaveValue('Gracias');
	});
});
