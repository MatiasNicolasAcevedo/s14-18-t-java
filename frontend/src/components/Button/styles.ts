const BASE =
	'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-center text-base leading-tight font-bold transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 disabled:pointer-events-none disabled:opacity-60 aria-disabled:transform-none! aria-disabled:cursor-default! aria-disabled:opacity-60';

const VARIANTS = {
	/** Botón blanco con brillo violeta, el de la marca. */
	glow: 'bg-white text-ink shadow-glow',
	solid: 'bg-brand-deep text-white shadow-card',
	outline: 'border-2 border-brand-deep bg-white/70 text-brand-deep',
};

export type ButtonVariant = keyof typeof VARIANTS;

/** Aspecto de botón, para usar también en enlaces. */
export const buttonStyles = (variant: ButtonVariant = 'glow', extra = '') =>
	`${BASE} ${VARIANTS[variant]} ${extra}`;
