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
				className='text-sm font-semibold text-black'
			>
				{label}
			</label>
			<input
				{...input}
				id={id}
				aria-invalid={Boolean(error)}
				aria-describedby={note ? `${id}-note` : undefined}
				className={`w-full rounded-lg border bg-white py-3 pl-5 pr-4 text-base text-black ${error ? 'border-red-700 ring-2 ring-red-700' : 'border-black'}`}
			/>
			{note && (
				<p
					id={`${id}-note`}
					className={`text-sm ${error ? 'font-semibold text-red-800' : 'text-gray-700'}`}
				>
					{note}
				</p>
			)}
		</div>
	);
}
