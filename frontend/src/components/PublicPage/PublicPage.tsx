import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from '@/components/Logo/Logo';

interface Props {
	title: string;
	children: ReactNode;
}

/** Página de texto que se lee con o sin sesión. El logo lleva al panel o a la portada. */
export const PublicPage = ({ title, children }: Props) => (
	<>
		<title>{`${title} · Aware Gaming`}</title>
		<header className='border-b'>
			<div className='gutter flex h-18 items-center'>
				<Link
					to='/'
					aria-label='Aware Gaming, ir al inicio'
				>
					<Logo className='w-28' />
				</Link>
			</div>
		</header>
		<main className='gutter max-w-3xl py-12'>
			<h1 className='text-4xl font-black sm:text-5xl'>{title}</h1>
			{children}
		</main>
	</>
);
