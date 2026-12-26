const TIME: Intl.DateTimeFormatOptions = {
	hour: '2-digit',
	minute: '2-digit',
	hour12: false,
};
const time = new Intl.DateTimeFormat('es-AR', TIME);
const dayAndTime = new Intl.DateTimeFormat('es-AR', {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
	...TIME,
});

/** «a las 18:30» si es hoy; «el viernes 26 de diciembre, 18:30» si no. */
export function formatMoment(iso: string, now = new Date()) {
	const date = new Date(iso);
	return date.toDateString() === now.toDateString()
		? `a las ${time.format(date)}`
		: `el ${dayAndTime.format(date)}`;
}
