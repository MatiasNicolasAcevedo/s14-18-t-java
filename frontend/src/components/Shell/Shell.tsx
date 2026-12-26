import { Suspense } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import pattern from '@/assets/images/pattern.webp';
import { Icon, type IconName } from '@/components/Icon/Icon';
import { Loading } from '@/components/Loading/Loading';
import { Logo } from '@/components/Logo/Logo';
import { QueryError } from '@/components/Notice/QueryError';
import { useGetProfileQuery } from '@/services/api';
import { formatNumber } from '@/utils/numbers';

const LINKS: { to: string; label: string; icon: IconName }[] = [
	{ to: '/panel', label: 'Panel', icon: 'home' },
	{ to: '/juegos', label: 'Juegos', icon: 'games' },
	{ to: '/estadisticas', label: 'Números', icon: 'chart' },
	{ to: '/limites', label: 'Límites', icon: 'limits' },
	{ to: '/foro', label: 'Foro', icon: 'forum' },
];

/** Marco de las pantallas con sesión: navegación arriba en escritorio y abajo en celular. */
export default function Shell() {
	const { data: user, error, refetch } = useGetProfileQuery();

	return (
		<div
			className='min-h-svh bg-white bg-cover bg-fixed bg-center pb-24 md:pb-0'
			style={{ backgroundImage: `url(${pattern})` }}
		>
			<a
				href='#contenido'
				className='sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:rounded-xl focus:bg-white focus:p-3'
			>
				Ir al contenido
			</a>
			<header className='sticky top-0 z-20 border-b bg-white/95'>
				<div className='gutter flex h-16 items-center justify-between gap-4 md:h-18'>
					<Link
						to='/panel'
						aria-label='Aware Gaming, ir al panel'
					>
						<Logo className='w-24 sm:w-28' />
					</Link>
					<nav
						aria-label='Secciones'
						className='fixed inset-x-0 bottom-0 border-t bg-white pb-[env(safe-area-inset-bottom)] md:static md:border-0'
					>
						<ul className='flex justify-around lg:gap-2'>
							{LINKS.map(({ to, label, icon }) => (
								<li
									key={to}
									className='flex-1 md:flex-none'
								>
									<NavLink
										to={to}
										className={({ isActive }) =>
											`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-xs font-bold md:min-h-11 md:flex-row md:gap-2 md:px-2 md:text-sm lg:px-3 lg:text-base ${isActive ? 'text-brand-deep md:bg-brand-soft' : 'text-ink-soft hover:text-ink'}`
										}
									>
										<Icon
											name={icon}
											className='size-6 md:size-5'
										/>
										{label}
									</NavLink>
								</li>
							))}
						</ul>
					</nav>
					<div className='flex items-center gap-1 sm:gap-3'>
						{user && (
							<p className='flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 font-extrabold text-brand-deep tabular-nums'>
								<Icon
									name='coin'
									className='size-5'
								/>
								{formatNumber(user.credits)}
								<span className='sr-only'>créditos</span>
							</p>
						)}
						<NavLink
							to='/cuenta'
							aria-label='Tu cuenta'
							className={({ isActive }) =>
								`flex size-11 items-center justify-center rounded-full ${isActive ? 'bg-brand-soft text-brand-deep' : 'text-ink-soft hover:text-ink'}`
							}
						>
							<Icon name='user' />
						</NavLink>
					</div>
				</div>
			</header>
			<main
				id='contenido'
				className='gutter py-6 md:py-10'
			>
				{user && (
					<Suspense fallback={<Loading />}>
						<Outlet />
					</Suspense>
				)}
				{!user && error && (
					<QueryError
						error={error}
						onRetry={refetch}
					/>
				)}
				{!user && !error && <Loading />}
			</main>
			<footer className='gutter flex flex-wrap justify-center gap-x-6 pb-6'>
				{[
					['/soporte', 'Ayuda y soporte'],
					['/condiciones', 'Condiciones de uso'],
				].map(([to, label]) => (
					<Link
						key={to}
						to={to}
						className='rounded-lg bg-white/80 px-2 py-2 font-semibold underline underline-offset-4'
					>
						{label}
					</Link>
				))}
			</footer>
		</div>
	);
}
