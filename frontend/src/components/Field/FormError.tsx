import type { ApiError } from '@/services/apiError';

interface Props {
	error?: ApiError;
}

/** Lo que falló al enviar, salvo lo que ya se muestra al lado de cada campo. */
export function FormError({ error }: Props) {
	return (
		<div role='alert'>
			{error && (
				<p className='rounded-lg border border-red-700 bg-white p-3 text-sm font-semibold text-red-800'>
					{error.message}
				</p>
			)}
		</div>
	);
}
