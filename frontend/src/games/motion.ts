/** Falso si la persona pidió menos movimiento: el resultado se muestra sin animación. */
export const canAnimate = () =>
	window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches ??
	false;

export const wait = (ms: number) =>
	new Promise<void>(resolve => {
		setTimeout(resolve, ms);
	});
