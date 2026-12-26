import type { ReactNode } from 'react';

const TONES = {
	info: 'border-brand bg-brand-soft',
	warning: 'border-ember bg-[#fff3e8]',
	error: 'border-danger bg-white',
};

interface Props {
	tone?: keyof typeof TONES;
	title?: string;
	children?: ReactNode;
	/** Interrumpe al lector de pantalla: para lo que la persona acaba de provocar. */
	urgent?: boolean;
}

export const Notice = ({ tone = 'info', title, children, urgent }: Props) => (
	<div
		role={urgent ? 'alert' : 'status'}
		className={`rounded-2xl border-2 p-4 ${TONES[tone]}`}
	>
		{title && <p className='text-lg font-extrabold'>{title}</p>}
		{children}
	</div>
);
