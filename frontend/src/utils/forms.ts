/** Textos de un formulario, por nombre de campo. */
export function readForm(form: HTMLFormElement): Record<string, string> {
	const entries = [...new FormData(form)].map(([name, value]) => [
		name,
		typeof value === 'string' ? value : '',
	]);
	return Object.fromEntries(entries);
}

/** Años cumplidos a una fecha `AAAA-MM-DD`; NaN si no es una fecha. */
export function ageAt(birthDate: string, today = new Date()): number {
	if (!birthDate) return NaN;
	const [year, month, day] = birthDate.split('-').map(Number);
	const hadBirthday =
		today.getMonth() + 1 > month ||
		(today.getMonth() + 1 === month && today.getDate() >= day);
	return today.getFullYear() - year - (hadBirthday ? 0 : 1);
}
