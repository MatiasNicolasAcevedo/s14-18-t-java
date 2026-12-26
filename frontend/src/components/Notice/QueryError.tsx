import { Button } from '@/components/Button/Button';
import { isApiError } from '@/services/apiError';
import { Notice } from './Notice';

interface Props {
	error: unknown;
	onRetry: () => void;
}

/** Lo que se muestra en lugar de una pantalla que no se pudo cargar. */
export const QueryError = ({ error, onRetry }: Props) => (
	<Notice
		urgent
		tone='error'
	>
		<p>{isApiError(error) && error.message}</p>
		<Button
			variant='outline'
			onClick={onRetry}
			className='mt-3'
		>
			Reintentar
		</Button>
	</Notice>
);
