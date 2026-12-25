import { Navigate, Route, Routes } from 'react-router';
import { Posts } from '@/components/Posts/Posts';
import DashboardPage from '@/pages/DashboardPage';
import ForoMain from '@/pages/ForoMain';
import LandingPage from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import Post from '@/pages/Post';
import { ProfilePage } from '@/pages/ProfilePage';
import { RegisterPage } from '@/pages/RegisterPage';
import { RoulletePage } from '@/pages/RoulletePage';
import { GuestOnly, RequireSession } from './guards';

export const AppRoutes = () => (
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
			<Route
				path='dashboard'
				element={<DashboardPage />}
			>
				<Route
					index
					element={
						<Navigate
							replace
							to='profile'
						/>
					}
				/>
				<Route
					path='profile'
					element={<ProfilePage />}
				/>
				<Route
					path='roullete'
					element={<RoulletePage />}
				/>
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
			path='*'
			element={
				<Navigate
					replace
					to='/'
				/>
			}
		/>
	</Routes>
);
