import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';
import { useLoginMutation } from '@/services/api';
import { useAppDispatch, useAppSelector } from '@/store';
import { signedIn, signedOut } from '@/store/session/slice';
import { DEMO_LOGIN } from './seed';
import { clearState } from './state';
import { STOPS } from './stops';
import { Tour } from './Tour';

const LINK = 'min-h-11 font-bold underline underline-offset-4';
const REPOSITORY = 'https://github.com/MatiasNicolasAcevedo/s14-18-t-java';

/** Aviso, entrada en un clic y recorrido de la demo online. No está en el sitio normal. */
export function Demo() {
	const [stop, setStop] = useState<number>();
	const [failed, setFailed] = useState(false);
	const [login] = useLoginMutation();
	const hasSession = useAppSelector(state => Boolean(state.session.token));
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	const entry = useRef<HTMLButtonElement>(null);

	const show = (next: number) => {
		setStop(next);
		navigate(STOPS[next].path);
	};

	const close = () => {
		flushSync(() => setStop(undefined));
		// El foco vuelve a donde se abre el recorrido, sin mover la pantalla
		entry.current?.focus({ preventScroll: true });
	};

	const start = async () => {
		if (!hasSession) {
			const { data: token } = await login(DEMO_LOGIN);
			// Pasa si se le cambió la contraseña a Mora
			setFailed(!token);
			if (!token) return;
			dispatch(signedIn(token));
		}
		show(0);
	};

	const reset = () => {
		dispatch(signedOut());
		clearState();
		// Se recarga todo: no queda nada de lo anterior en memoria
		window.location.assign(import.meta.env.BASE_URL);
	};

	return (
		<>
			<aside
				aria-label='Demo'
				className='bg-ink text-white [--focus:#fff]'
			>
				<div className='gutter flex flex-wrap items-center gap-x-6 py-1'>
					<p className='mr-auto py-1.5'>
						<b>Demo.</b> Todo pasa en tu navegador: no escribas datos reales.
					</p>
					<div className='flex flex-wrap items-center gap-x-5 sm:gap-x-6'>
						<button
							ref={entry}
							type='button'
							onClick={start}
							className={LINK}
						>
							{hasSession ? 'Ver el recorrido' : 'Entrar como Mora'}
						</button>
						<button
							type='button'
							onClick={reset}
							className={LINK}
						>
							Reiniciar
						</button>
						<a
							href={REPOSITORY}
							className={`${LINK} inline-flex items-center`}
						>
							Código
						</a>
					</div>
					{failed && (
						<p
							role='alert'
							className='w-full pb-2'
						>
							Mora cambió su contraseña. Tocá «Reiniciar» para recuperar su
							cuenta.
						</p>
					)}
				</div>
			</aside>
			{hasSession && stop !== undefined && (
				<Tour
					stop={stop}
					onMove={show}
					onClose={close}
				/>
			)}
		</>
	);
}
