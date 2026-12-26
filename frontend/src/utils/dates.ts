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

const day = new Intl.DateTimeFormat('es-AR', {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
});
const shortDay = new Intl.DateTimeFormat('es-AR', {
	day: 'numeric',
	month: 'short',
});

/** Una fecha `AAAA-MM-DD` es ese día acá, no la medianoche de Londres. */
const localDate = (date: string) => new Date(`${date}T00:00`);

export const formatDay = (date: string) => day.format(localDate(date));
export const formatShortDay = (date: string) =>
	shortDay.format(localDate(date));

const dateAndTime = new Intl.DateTimeFormat('es-AR', {
	day: 'numeric',
	month: 'short',
	...TIME,
	timeZone: 'America/Argentina/Buenos_Aires',
});
/** En hora de Buenos Aires, como los días de las estadísticas. */
export const formatDateTime = (iso: string) =>
	dateAndTime.format(new Date(iso));
