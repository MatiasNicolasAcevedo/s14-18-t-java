import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Loading } from '@/components/Loading/Loading';
import LandingPage from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { TermsPage } from '@/pages/TermsPage';
import { GuestOnly, RequireSession } from './guards';

// Lo que se ve con sesión se baja recién al entrar: la portada carga liviana
const Shell = lazy(() => import('@/components/Shell/Shell'));
const HomePage = lazy(() => import('@/pages/HomePage'));
const StatsPage = lazy(() => import('@/pages/stats/StatsPage'));
const LimitsPage = lazy(() => import('@/pages/limits/LimitsPage'));
const AccountPage = lazy(() => import('@/pages/account/AccountPage'));
const GamesPage = lazy(() => import('@/pages/games/GamesPage'));
const RoulettePage = lazy(() => import('@/pages/games/RoulettePage'));
const DicePage = lazy(() => import('@/pages/games/DicePage'));
const SlotPage = lazy(() => import('@/pages/games/SlotPage'));
const ForoMain = lazy(() => import('@/pages/ForoMain'));
const Posts = lazy(() => import('@/components/Posts/Posts'));
const Post = lazy(() => import('@/pages/Post'));

export const AppRoutes = () => (
	<Suspense fallback={<Loading />}>
		<Routes>
			<Route element={<GuestOnly />}>
				<Route
					index
					element={<LandingPage />}
				/>
				<Route
					path='login'
					element={<LoginPage />}
				/>
				<Route
					path='register'
					element={<RegisterPage />}
				/>
			</Route>
			<Route element={<RequireSession />}>
				<Route element={<Shell />}>
					<Route
						path='panel'
						element={<HomePage />}
					/>
					<Route
						path='estadisticas'
						element={<StatsPage />}
					/>
					<Route
						path='limites'
						element={<LimitsPage />}
					/>
					<Route
						path='cuenta'
						element={<AccountPage />}
					/>
					<Route path='juegos'>
						<Route
							index
							element={<GamesPage />}
						/>
						<Route
							path='ruleta'
							element={<RoulettePage />}
						/>
						<Route
							path='dados'
							element={<DicePage />}
						/>
						<Route
							path='slot'
							element={<SlotPage />}
						/>
					</Route>
					<Route
						path='foro'
						element={<ForoMain />}
					>
						<Route
							index
							element={<Posts />}
						/>
						<Route
							path='post'
							element={<Post />}
						/>
					</Route>
				</Route>
			</Route>
			<Route
				path='condiciones'
				element={<TermsPage />}
			/>
			<Route
				path='*'
				element={
					<Navigate
						replace
						to='/'
					/>
				}
			/>
		</Routes>
	</Suspense>
);
