import type { ApiError } from '@/services/apiError';

interface Props {
	error?: ApiError;
}

/** Lo que falló al enviar, salvo lo que ya se muestra al lado de cada campo. */
export function FormError({ error }: Props) {
	return (
		<div role='alert'>
			{error && (
				<p className='rounded-xl border-2 border-danger bg-white p-3 font-semibold text-danger'>
					{error.message}
				</p>
			)}
		</div>
	);
}
