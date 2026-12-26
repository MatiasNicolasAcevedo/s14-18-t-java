import type { ReactNode } from 'react';

interface Props {
	/** Agrupa las opciones: con flechas se pasa de una a otra. */
	name: string;
	checked: boolean;
	onChange: () => void;
	children: ReactNode;
	/** Nombre para lectores de pantalla, si el texto visible no alcanza. */
	label?: string;
	className?: string;
	disabled?: boolean;
}

/** Una opción entre varias, con aspecto de ficha. Por dentro es un `radio` común. */
export const Choice = ({
	name,
	checked,
	onChange,
	children,
	label,
	className = 'border-line bg-white',
	disabled,
}: Props) => (
	<label
		className={`relative flex min-h-11 min-w-0 flex-col items-center justify-center rounded-xl border-2 px-1 py-1 text-center leading-tight font-bold has-checked:z-1 has-checked:border-brand-deep has-checked:ring-3 has-checked:ring-ember has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-brand-deep ${disabled ? 'opacity-50' : 'cursor-pointer'} ${className}`}
	>
		<input
			type='radio'
			name={name}
			checked={checked}
			onChange={onChange}
			disabled={disabled}
			aria-label={label}
			className='sr-only'
		/>
		{children}
	</label>
);
