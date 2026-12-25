import { type InputHTMLAttributes, useId } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
	label: string;
	name: string;
	error?: string;
	hint?: string;
}

/** Campo de formulario con etiqueta, ayuda y error enlazados para lectores de pantalla. */
export function Field({ label, error, hint, ...input }: Props) {
	const id = useId();
	const note = error ?? hint;
	return (
		<div className='flex w-full flex-col gap-1'>
			<label
				htmlFor={id}
				className='font-bold text-ink'
			>
				{label}
			</label>
			<input
				{...input}
				id={id}
				aria-invalid={Boolean(error)}
				aria-describedby={note ? `${id}-note` : undefined}
				className={`min-h-12 w-full min-w-0 rounded-xl border-2 bg-white px-4 py-2.5 text-base text-ink ${error ? 'border-danger' : 'border-ink-soft/60'}`}
			/>
			{note && (
				<p
					id={`${id}-note`}
					className={`text-sm ${error ? 'font-bold text-danger' : 'text-ink-soft'}`}
				>
					{note}
				</p>
			)}
		</div>
	);
}
