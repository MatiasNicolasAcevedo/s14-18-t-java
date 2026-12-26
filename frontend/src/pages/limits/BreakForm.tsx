import { useState } from 'react';
import { Button } from '@/components/Button/Button';
import { Choice } from '@/components/Choice/Choice';
import { Dialog } from '@/components/Dialog/Dialog';
import { FormError } from '@/components/Field/FormError';
import { useTakeBreakMutation } from '@/services/api';
import { isApiError } from '@/services/apiError';
import { formatMoment } from '@/utils/dates';

const OPTIONS = [1, 7, 30];
const daysLabel = (days: number) => (days === 1 ? '1 día' : `${days} días`);

export function BreakForm({ breakUntil }: { breakUntil: string | null }) {
	const [days, setDays] = useState(1);
	const [confirming, setConfirming] = useState(false);
	const [takeBreak, { isLoading, error }] = useTakeBreakMutation();

	const confirm = async () => {
		await takeBreak({ days });
		setConfirming(false);
	};

	return (
		<section
			aria-label='Pausa'
			className='rounded-3xl bg-brand-deep p-5 text-white shadow-card [--focus:#fff] sm:p-8'
		>
			<h2 className='text-3xl font-black'>
				{breakUntil ? 'Estás en una pausa' : 'Tomarte una pausa'}
			</h2>
			<p className='mt-2 max-w-2xl text-lg'>
				{breakUntil
					? `Podés volver a jugar ${formatMoment(breakUntil)}. Mientras tanto siguen abiertos el foro y tus números. Si te hace falta, la podés alargar.`
					: 'Mientras dura no se puede jugar, y no se puede acortar ni cancelar. El foro y tus números siguen abiertos.'}
			</p>
			<fieldset className='mt-5 grid max-w-md grid-cols-3 gap-2 text-ink'>
				<legend className='sr-only'>Cuánto dura</legend>
				{OPTIONS.map(option => (
					<Choice
						key={option}
						name='break'
						checked={option === days}
						onChange={() => setDays(option)}
					>
						{daysLabel(option)}
					</Choice>
				))}
			</fieldset>
			<div className='mt-4 max-w-md'>
				<FormError error={isApiError(error) ? error : undefined} />
			</div>
			<Button
				className='mt-4 max-sm:w-full'
				onClick={() => setConfirming(true)}
			>
				Empezar una pausa de {daysLabel(days)}
			</Button>
			{confirming && (
				<Dialog
					title={`¿Empezar ${daysLabel(days)} de pausa?`}
					onClose={() => setConfirming(false)}
				>
					<p className='mt-2'>
						Empieza ahora y no se puede cancelar. Vas a poder jugar de nuevo
						cuando termine.
					</p>
					<div className='mt-6 flex flex-wrap gap-3 [--focus:var(--color-brand-deep)]'>
						{/* Primero la salida: es la que recibe el foco al abrirse */}
						<Button
							variant='outline'
							onClick={() => setConfirming(false)}
						>
							Ahora no
						</Button>
						<Button
							variant='solid'
							busy={isLoading && 'Empezando…'}
							onClick={confirm}
						>
							Empezar la pausa
						</Button>
					</div>
				</Dialog>
			)}
		</section>
	);
}
