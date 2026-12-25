export interface Credentials {
	email: string;
	password: string;
}

export interface Registration extends Credentials {
	firstName: string;
	lastName: string;
	dni: string;
	age: number;
}
