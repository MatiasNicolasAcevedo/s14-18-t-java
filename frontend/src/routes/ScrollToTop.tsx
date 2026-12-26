import { useEffect } from 'react';
import { useLocation } from 'react-router';

/** Cada pantalla empieza desde arriba, o desde la sección que pide el enlace (`/#juegos`). */
export function ScrollToTop() {
	const { pathname } = useLocation();
	useEffect(() => {
		// Se lee acá para no repetir el salto con los enlaces de la misma pantalla, que se desplazan suave
		const { hash } = window.location;
		const section = hash && document.getElementById(hash.slice(1));
		if (section) section.scrollIntoView({ behavior: 'instant' });
		else window.scrollTo({ top: 0, behavior: 'instant' });
	}, [pathname]);
	return null;
}
