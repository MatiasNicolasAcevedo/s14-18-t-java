interface Props {
	name: string;
}

/** Círculo con la inicial. Ocupa todo el espacio de su contenedor. */
export function Avatar({ name }: Props) {
	return (
		<span
			aria-hidden='true'
			className='flex size-full items-center justify-center rounded-full bg-linear-to-br from-brand to-blush font-black text-white'
		>
			{name.trim().charAt(0).toUpperCase()}
		</span>
	);
}
