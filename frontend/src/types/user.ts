export interface User {
	idUser: number;
	firstName: string;
	lastName: string;
	email: string;
	dni: string;
	age: number;
	credits: number;
	role: 'USER' | 'ADMIN';
}

/** Solo cambia lo que se manda. Para cambiar la contraseña hace falta la actual. */
export interface UserUpdate {
	firstName?: string;
	lastName?: string;
	dni?: string;
	password?: string;
	currentPassword?: string;
}
