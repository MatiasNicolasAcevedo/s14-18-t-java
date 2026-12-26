import { Notice } from '@/components/Notice/Notice';
import type { ApiError } from '@/services/apiError';
import { formatMoment } from '@/utils/dates';

/** Rechazos por límites: título y qué se puede hacer. El motivo exacto lo escribe la API. */
const REASONS: Record<string, { title: string; hint?: string }> = {
	INSUFFICIENT_CREDITS: {
		title: 'No te alcanzan los créditos',
		hint: 'Cada día recibís 100 más.',
	},
	BET_ABOVE_LIMIT: { title: 'Pasa tu apuesta máxima' },
	DAILY_LOSS_LIMIT: { title: 'Pasa tu límite del día' },
	SESSION_LIMIT: { title: 'Hora de descansar' },
	ON_BREAK: { title: 'Estás en una pausa' },
};

export function Rejection({ error }: { error: ApiError }) {
	const reason = REASONS[error.code];
	return (
		<Notice
			urgent
			tone={reason ? 'warning' : 'error'}
			title={reason?.title}
		>
			<p>
				{error.message}
				{reason && '.'} {reason?.hint}
				{error.availableAt &&
					`${error.code === 'DAILY_LOSS_LIMIT' ? 'El límite se renueva' : 'Podés volver a jugar'} ${formatMoment(error.availableAt)}.`}
			</p>
		</Notice>
	);
}
