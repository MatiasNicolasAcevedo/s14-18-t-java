import { Link } from 'react-router';
import { PublicPage } from '@/components/PublicPage/PublicPage';
import { Helplines } from './Helplines';

export const HelpPage = () => (
	<PublicPage title='Dónde pedir ayuda'>
		<p className='mt-4 mb-8 text-xl'>
			Si el juego dejó de ser un juego, no hace falta resolverlo a solas.
		</p>
		<Helplines />
		<p className='mt-8 text-lg'>
			¿Es por algo de la app?{' '}
			<Link
				to='/soporte'
				className='font-bold text-brand-deep underline'
			>
				Escribile al equipo de soporte
			</Link>
			, con tu cuenta.
		</p>
	</PublicPage>
);
