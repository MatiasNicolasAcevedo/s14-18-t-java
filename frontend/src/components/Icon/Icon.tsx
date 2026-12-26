const PATHS = {
	home: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5',
	games:
		'M7 8h10a5 5 0 0 1 4.9 6l-.4 2a2.6 2.6 0 0 1-4.5 1.2L15 15H9l-2 2.2A2.6 2.6 0 0 1 2.5 16l-.4-2A5 5 0 0 1 7 8ZM8 10.5v3M6.5 12h3M16.5 11.2v.01M17.5 13v.01',
	limits:
		'M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6L12 3ZM8.5 12l2.5 2.5 4.5-5',
	chart: 'M4 20h16M7 16v-4M12 16V5M17 16V9',
	forum: 'M4 5h16v11h-9l-4.5 4v-4H4V5ZM8 9h8M8 12h5',
	help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 16.5v.01',
	user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20c.8-3.7 3.7-5.5 7.5-5.5s6.7 1.8 7.5 5.5',
	coin: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
	clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.5V12l3 2',
	heart:
		'M12 20S4 15 4 9.5A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.5C20 15 12 20 12 20Z',
};

export type IconName = keyof typeof PATHS;

interface Props {
	name: IconName;
	className?: string;
	filled?: boolean;
}

export const Icon = ({ name, className = 'size-6', filled = false }: Props) => (
	<svg
		aria-hidden='true'
		viewBox='0 0 24 24'
		fill={filled ? 'currentColor' : 'none'}
		stroke='currentColor'
		strokeWidth='1.8'
		strokeLinecap='round'
		strokeLinejoin='round'
		className={`shrink-0 ${className}`}
	>
		<path d={PATHS[name]} />
	</svg>
);
