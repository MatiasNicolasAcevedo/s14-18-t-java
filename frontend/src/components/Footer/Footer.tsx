import { Link } from 'react-router';
import { Logo } from '@/components/Logo/Logo';

const REPOSITORY = 'https://github.com/MatiasNicolasAcevedo/s14-18-t-java';
const LINK =
	'inline-block py-2 font-semibold underline-offset-4 hover:underline';

export function Footer() {
	return (
		<footer className='bg-brand-deep text-white [--focus:#fff]'>
			<div className='gutter flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between'>
				<div className='max-w-md'>
					<Logo
						onDark
						className='w-40'
					/>
					<p className='mt-4'>
						Solo para mayores de 18. Los créditos son virtuales: no se compran,
						no se cobran y no valen dinero.
					</p>
				</div>
				<nav
					aria-label='Pie de página'
					className='flex flex-wrap gap-x-8'
				>
					<Link
						to='/login'
						className={LINK}
					>
						Ingresar
					</Link>
					<Link
						to='/ayuda'
						className={LINK}
					>
						Dónde pedir ayuda
					</Link>
					<Link
						to='/condiciones'
						className={LINK}
					>
						Condiciones de uso
					</Link>
					<a
						href={REPOSITORY}
						className={LINK}
					>
						Código en GitHub
					</a>
				</nav>
			</div>
		</footer>
	);
}
