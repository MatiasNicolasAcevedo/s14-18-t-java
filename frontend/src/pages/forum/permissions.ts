import type { Author } from '@/types/forum';
import type { User } from '@/types/user';

interface Written {
	author: Author;
}

export const isMine = ({ author }: Written, user: User) =>
	author.id === user.idUser;

/** El equipo puede borrar lo de otra persona, pero no cambiarle las palabras. */
export const canDelete = (written: Written, user: User) =>
	isMine(written, user) || user.role === 'ADMIN';
