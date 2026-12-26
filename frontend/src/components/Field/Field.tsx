import {
	type InputHTMLAttributes,
	type ReactNode,
	type TextareaHTMLAttributes,
	useId,
} from 'react';

interface Common {
	label: string;
	name: string;
	error?: string;
	hint?: string;
}

/** Etiqueta, ayuda y error, enlazados al control para lectores de pantalla. */
function Labelled({
	label,
	error,
	hint,
	render,
}: Omit<Common, 'name'> & {
	render: (props: {
		id: string;
		'aria-invalid': boolean;
		'aria-describedby'?: string;
		className: string;
	}) => ReactNode;
}) {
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
			{render({
				id,
				'aria-invalid': Boolean(error),
				'aria-describedby': note ? `${id}-note` : undefined,
				className: `min-h-12 w-full min-w-0 rounded-xl border-2 bg-white px-4 py-2.5 text-base text-ink ${error ? 'border-danger' : 'border-ink-soft/60'}`,
			})}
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

/** Campo de una línea. */
export const Field = ({
	label,
	error,
	hint,
	...input
}: Common & InputHTMLAttributes<HTMLInputElement>) => (
	<Labelled
		{...{ label, error, hint }}
		render={props => (
			<input
				{...input}
				{...props}
			/>
		)}
	/>
);

/** Campo para textos largos. */
export const TextArea = ({
	label,
	error,
	hint,
	...textarea
}: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) => (
	<Labelled
		{...{ label, error, hint }}
		render={props => (
			<textarea
				{...textarea}
				{...props}
			/>
		)}
	/>
);
