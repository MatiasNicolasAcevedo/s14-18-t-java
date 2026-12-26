import { type FormEvent, useState } from 'react';
import { Button } from '@/components/Button/Button';
import { TextArea } from '@/components/Field/Field';
import { FormError } from '@/components/Field/FormError';
import { type ApiError, isApiError } from '@/services/apiError';
import { focusFirstError, missingFields, readForm } from '@/utils/forms';

interface Props {
	label: string;
	submit: string;
	initial?: string;
	/** Devuelve el error, si no se pudo guardar. */
	onSave: (comment: string) => Promise<{ error?: unknown }>;
	onCancel?: () => void;
}

export function CommentForm({
	label,
	submit,
	initial,
	onSave,
	onCancel,
}: Props) {
	const [missing, setMissing] = useState<Record<string, string>>({});
	const [failure, setFailure] = useState<ApiError>();
	const [saving, setSaving] = useState(false);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = event.currentTarget;
		const values = readForm(form);
		const found = missingFields(values, { comment: 'Escribí un comentario' });
		setMissing(found);
		setFailure(undefined);
		if (found.comment) return focusFirstError(form, found);

		setSaving(true);
		const { error } = await onSave(values.comment.trim());
		setSaving(false);
		if (isApiError(error)) setFailure(error);
		else form.reset();
	};

	return (
		<form
			noValidate
			aria-label={label}
			onSubmit={handleSubmit}
			className='flex flex-col gap-3'
		>
			<TextArea
				autoFocus={Boolean(onCancel)}
				label={label}
				name='comment'
				rows={3}
				maxLength={500}
				defaultValue={initial}
				error={missing.comment ?? failure?.fields.comment}
			/>
			<FormError error={failure} />
			<div className='flex flex-wrap gap-3'>
				<Button
					type='submit'
					variant='solid'
					busy={saving && 'Guardando…'}
				>
					{submit}
				</Button>
				{onCancel && (
					<Button
						variant='outline'
						onClick={onCancel}
					>
						Cancelar
					</Button>
				)}
			</div>
		</form>
	);
}
