import dark from '@/assets/images/logo.webp';
import light from '@/assets/images/logo-light.webp';

interface Props {
	/** Para fondos oscuros. */
	onDark?: boolean;
	className?: string;
}

export function Logo({ onDark = false, className = 'w-32' }: Props) {
	return (
		<img
			src={onDark ? light : dark}
			alt='Aware Gaming'
			width={398}
			height={159}
			className={`h-auto ${className}`}
		/>
	);
}
