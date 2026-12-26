import { useEffect } from 'react';
import { useLocation } from 'react-router';

/** Cada pantalla empieza desde arriba, o desde la sección que pide el enlace (`/#juegos`). */
export function ScrollToTop() {
	const { pathname, hash } = useLocation();
	useEffect(() => {
		const section = hash && document.getElementById(hash.slice(1));
		if (section) section.scrollIntoView({ behavior: 'instant' });
		else window.scrollTo({ top: 0, behavior: 'instant' });
	}, [pathname, hash]);
	return null;
}
