import { NavLink } from 'react-router';
import { useAppDispatch } from '@/store';
import { signedOut } from '@/store/session/slice';

const LINKS = [
	{ to: '/dashboard/profile', label: 'Panel' },
	{ to: '/dashboard/roullete', label: 'Spin Wise' },
	{ to: '/dashboard/foro', label: 'Foro' },
];

const ITEM =
	'block w-full rounded-lg px-4 py-2 text-left text-sm font-bold text-cool-gray-900 hover:bg-white/60';

const MenuIcon = () => {
	const dispatch = useAppDispatch();
	return (
		<nav
			aria-label='Secciones'
			className='flex shrink-0 flex-wrap gap-1 self-start rounded-[20px] bg-teal-600/20 p-3 font-Nunito backdrop-blur-[30px] lg:w-48 lg:flex-col'
		>
			{LINKS.map(({ to, label }) => (
				<div key={to}>
					<NavLink
						to={to}
						className={({ isActive }) =>
							`${ITEM} ${isActive ? 'bg-white' : ''}`
						}
					>
						{label}
					</NavLink>
				</div>
			))}
			<button
				type='button'
				onClick={() => dispatch(signedOut())}
				className={`${ITEM} max-lg:w-auto`}
			>
				Cerrar sesión
			</button>
		</nav>
	);
};

export default MenuIcon;
