import { Navigate, Outlet } from 'react-router';
import { useAppSelector } from '@/store';

/** Pantallas con sesión: sin ella llevan al ingreso. */
export function RequireSession() {
	const token = useAppSelector(state => state.session.token);
	return token ? (
		<Outlet />
	) : (
		<Navigate
			replace
			to='/login'
		/>
	);
}

/** Portada, ingreso y registro: con sesión llevan al panel. */
export function GuestOnly() {
	const token = useAppSelector(state => state.session.token);
	return token ? (
		<Navigate
			replace
			to='/dashboard/profile'
		/>
	) : (
		<Outlet />
	);
}
