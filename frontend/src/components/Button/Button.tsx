import type { ButtonHTMLAttributes } from 'react';
import { type ButtonVariant, buttonStyles } from './styles';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	/** Mientras hay un pedido en curso: texto que reemplaza al del botón, que no hace nada pero conserva el foco. */
	busy?: string | false;
}

export function Button({
	variant,
	busy,
	className,
	children,
	type = 'button',
	onClick,
	...props
}: Props) {
	return (
		<button
			{...props}
			type={type}
			aria-disabled={busy ? true : undefined}
			// También frena el envío del formulario
			onClick={busy ? event => event.preventDefault() : onClick}
			className={buttonStyles(variant, className)}
		>
			{busy || children}
		</button>
	);
}
