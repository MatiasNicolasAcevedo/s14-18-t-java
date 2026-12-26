import { ageAt } from './forms';

export type FieldErrors = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 8;

export const PASSWORD_HINT = `Al menos ${MIN_PASSWORD} caracteres`;

export function validateLogin({ email, password }: Record<string, string>) {
	const errors: FieldErrors = {};
	if (!EMAIL.test(email.trim())) errors.email = 'Ingresá un email válido';
	if (!password) errors.password = 'Ingresá tu contraseña';
	return errors;
}

export function validateIdentity(values: Record<string, string>) {
	const errors: FieldErrors = {};
	if (!values.firstName.trim()) errors.firstName = 'Ingresá tu nombre';
	if (!values.lastName.trim()) errors.lastName = 'Ingresá tu apellido';
	if (!values.dni.trim()) errors.dni = 'Ingresá tu DNI';
	return errors;
}

export function validateRegistration(values: Record<string, string>) {
	const errors = validateIdentity(values);
	if (!EMAIL.test(values.email.trim()))
		errors.email = 'Ingresá un email válido';
	if (values.password.length < MIN_PASSWORD) errors.password = PASSWORD_HINT;
	if (values.repeatPassword !== values.password)
		errors.repeatPassword = 'Las contraseñas no coinciden';
	const age = ageAt(values.birthDate);
	if (Number.isNaN(age)) errors.birthDate = 'Ingresá tu fecha de nacimiento';
	else if (age < 18) errors.birthDate = 'Tenés que ser mayor de 18 años';
	if (!values.accepted)
		errors.accepted = 'Tenés que aceptar las condiciones de uso';
	return errors;
}

export function validatePasswordChange(values: Record<string, string>) {
	const errors: FieldErrors = {};
	if (!values.currentPassword)
		errors.currentPassword = 'Ingresá tu contraseña actual';
	if (values.password.length < MIN_PASSWORD) errors.password = PASSWORD_HINT;
	if (values.repeatPassword !== values.password)
		errors.repeatPassword = 'Las contraseñas no coinciden';
	return errors;
}
