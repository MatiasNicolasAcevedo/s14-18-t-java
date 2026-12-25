import { Link, Outlet, useLocation } from 'react-router';
import MenuIcon from '@/components/MenuIcon/MenuIcon';
import { useGetProfileQuery } from '@/services/api';
import { isApiError } from '@/services/apiError';
import { useAppSelector } from '@/store';

const ROULETTE_BACKGROUNDS: Record<string, string> = {
	'': 'bg-roulette-dashboard',
	WIN: 'bg-roulette-win',
	LOSE: 'bg-roulette-lose',
};

const DashboardPage = () => {
	const { pathname } = useLocation();
	const result = useAppSelector(state => state.roullete.result);
	const { data: user, error, refetch } = useGetProfileQuery();
	const background =
		pathname === '/dashboard/roullete'
			? ROULETTE_BACKGROUNDS[result]
			: 'bg-aware-pattern';

	return (
		<div
			className={`flex min-h-screen w-full flex-col items-center gap-3 bg-cover p-4 pb-20 lg:p-10 ${background}`}
		>
			<header className='my-4 flex w-full justify-center bg-white py-2'>
				<Link
					to='/dashboard/profile'
					className='w-36'
				>
					<img
						src='https://res.cloudinary.com/dnxjwcku6/image/upload/v1713282432/Group_1000004231logo-min_fvzzlq.png'
						alt='Aware Gaming, ir al panel'
					/>
				</Link>
			</header>
			<div className='z-10 flex w-full max-w-7xl flex-col gap-3 lg:flex-row'>
				<MenuIcon />
				<main className='flex min-w-0 flex-1 flex-col gap-3 xl:flex-row'>
					{user && <Outlet />}
					{!user && isApiError(error) && (
						<div
							role='alert'
							className='rounded-lg bg-white p-6 text-black'
						>
							<p>{error.message}</p>
							<button
								type='button'
								onClick={refetch}
								className='mt-3 rounded-lg bg-gray-100 px-4 py-2 font-bold'
							>
								Reintentar
							</button>
						</div>
					)}
					{!user && !error && <p role='status'>Cargando tu panel…</p>}
				</main>
			</div>
		</div>
	);
};

export default DashboardPage;
