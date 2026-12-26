import { Link } from 'react-router';
import { buttonStyles } from '@/components/Button/styles';
import { Logo } from '@/components/Logo/Logo';

const SECTIONS = [
	{ href: '#cuentas', label: 'Las cuentas' },
	{ href: '#limites', label: 'Límites' },
	{ href: '#juegos', label: 'Juegos' },
	{ href: '#comunidad', label: 'Comunidad' },
];

export function NavBar() {
	return (
		<header className='sticky top-0 z-20 border-b bg-white/90 backdrop-blur-lg'>
			<div className='gutter flex h-18 items-center justify-between gap-4'>
				<Link to='/'>
					<Logo className='w-28 sm:w-32' />
				</Link>
				<nav
					aria-label='Secciones'
					className='hidden gap-8 font-semibold lg:flex'
				>
					{SECTIONS.map(({ href, label }) => (
						<a
							key={href}
							href={href}
							className='py-3 hover:text-brand-deep hover:underline'
						>
							{label}
						</a>
					))}
				</nav>
				<div className='flex items-center gap-1 sm:gap-3'>
					<Link
						to='/login'
						className='px-3 py-3 font-bold hover:underline'
					>
						Ingresar
					</Link>
					<Link
						to='/register'
						className={buttonStyles('glow', 'max-sm:hidden')}
					>
						Crear cuenta
					</Link>
				</div>
			</div>
		</header>
	);
}
