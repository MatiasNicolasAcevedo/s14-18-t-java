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

/** Lleva el foco al primer campo con error: en el celular puede haber quedado fuera de la vista. */
export function focusFirstError(
	form: HTMLFormElement,
	errors: Record<string, string>,
) {
	const field = [...form.elements].find(
		element =>
			(element instanceof HTMLInputElement ||
				element instanceof HTMLTextAreaElement) &&
			element.name in errors,
	);
	(field as HTMLElement | undefined)?.focus();
}

/** Mensaje de cada campo que quedó vacío o con solo espacios. */
export const missingFields = (
	values: Record<string, string>,
	messages: Record<string, string>,
) =>
	Object.fromEntries(
		Object.entries(messages).filter(([name]) => !values[name]?.trim()),
	);
