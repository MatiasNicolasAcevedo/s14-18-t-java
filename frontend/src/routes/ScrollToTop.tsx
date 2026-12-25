import { useEffect } from 'react';
import { useLocation } from 'react-router';

/** Cada pantalla empieza desde arriba, también si la anterior estaba desplazada. */
export function ScrollToTop() {
	const { pathname } = useLocation();
	useEffect(() => {
		window.scrollTo({ top: 0, behavior: 'instant' });
	}, [pathname]);
	return null;
}
