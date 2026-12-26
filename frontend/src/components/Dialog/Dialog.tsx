import { type ReactNode, useEffect, useId, useRef } from 'react';

interface Props {
	title: string;
	/** También al apretar Escape. */
	onClose: () => void;
	children: ReactNode;
}

/** Ventana sobre la pantalla: mientras está, el foco no sale de ella. Se muestra mientras está montada. */
export function Dialog({ title, onClose, children }: Props) {
	const ref = useRef<HTMLDialogElement>(null);
	const id = useId();

	useEffect(() => {
		const dialog = ref.current;
		dialog?.showModal();
		return () => dialog?.close();
	}, []);

	return (
		<dialog
			ref={ref}
			aria-labelledby={id}
			onCancel={event => {
				event.preventDefault();
				onClose();
			}}
			className='m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-6 text-ink shadow-card backdrop:bg-ink/60'
		>
			<h2
				id={id}
				className='text-2xl font-black'
			>
				{title}
			</h2>
			{children}
		</dialog>
	);
}
