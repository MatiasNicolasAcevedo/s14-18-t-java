import type { ButtonHTMLAttributes } from 'react';
import { type ButtonVariant, buttonStyles } from './styles';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	/** Mientras hay un pedido en curso: texto que reemplaza al del botón, que queda bloqueado. */
	busy?: string | false;
}

export function Button({
	variant,
	busy,
	className,
	children,
	disabled,
	type = 'button',
	...props
}: Props) {
	return (
		<button
			{...props}
			type={type}
			disabled={disabled || Boolean(busy)}
			className={buttonStyles(variant, className)}
		>
			{busy || children}
		</button>
	);
}
