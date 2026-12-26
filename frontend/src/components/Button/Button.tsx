import type { ButtonHTMLAttributes } from 'react';
import { type ButtonVariant, buttonStyles } from './styles';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	/** Mientras hay un pedido en curso: texto que reemplaza al del botón, que no hace nada pero conserva el foco. */
	busy?: string | false;
	/** Bloqueado por ahora, sin perder el foco: para lo que cambia mientras se usa. */
	unavailable?: boolean;
}

export function Button({
	variant,
	busy,
	unavailable,
	className,
	children,
	type = 'button',
	onClick,
	...props
}: Props) {
	const blocked = Boolean(busy) || unavailable;
	return (
		<button
			{...props}
			type={type}
			aria-disabled={blocked || undefined}
			// También frena el envío del formulario
			onClick={blocked ? event => event.preventDefault() : onClick}
			// Dejar apretado Enter no encadena jugadas ni confirma lo que se acaba de preguntar
			onKeyDown={event => event.repeat && event.preventDefault()}
			className={buttonStyles(variant, className)}
		>
			{busy || children}
		</button>
	);
}
