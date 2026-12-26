import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/Field/FormError';
import { isApiError } from '@/services/apiError';
import { Dialog } from './Dialog';

interface Props {
	title: string;
	text: string;
	busy: boolean;
	error?: unknown;
	onConfirm: () => void;
	onClose: () => void;
}

/** Pregunta antes de borrar. El foco cae en «Cancelar». */
export const ConfirmDelete = ({
	title,
	text,
	busy,
	error,
	onConfirm,
	onClose,
}: Props) => (
	<Dialog
		title={title}
		onClose={onClose}
	>
		<p className='mt-2 mb-4'>{text}</p>
		<FormError error={isApiError(error) ? error : undefined} />
		<div className='mt-4 flex flex-wrap gap-3'>
			<Button
				variant='outline'
				onClick={onClose}
			>
				Cancelar
			</Button>
			<Button
				variant='solid'
				busy={busy && 'Borrando…'}
				onClick={onConfirm}
			>
				Borrar
			</Button>
		</div>
	</Dialog>
);
