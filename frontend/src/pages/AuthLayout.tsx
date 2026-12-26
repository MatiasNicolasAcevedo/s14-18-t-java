import type { ReactNode } from 'react';
import { Link } from 'react-router';
import chips from '@/assets/images/chips.webp';
import gradient from '@/assets/images/gradient.webp';
import { Logo } from '@/components/Logo/Logo';

interface Props {
	title: string;
	children: ReactNode;
}

export function AuthLayout({ title, children }: Props) {
	return (
		<div
			className='relative isolate min-h-svh overflow-hidden bg-[#fbe3ec] bg-cover bg-left-top'
			style={{ backgroundImage: `url(${gradient})` }}
		>
			<title>{`${title} · Aware Gaming`}</title>
			<img
				src={chips}
				alt=''
				width={640}
				height={812}
				className='pointer-events-none absolute -top-10 -left-24 -z-10 w-64 md:top-24 md:left-0 md:w-[42vw] md:max-w-xl'
			/>
			<header className='gutter flex justify-end py-5 md:justify-start'>
				<Link
					to='/'
					aria-label='Aware Gaming, ir a la portada'
					className='rounded-2xl bg-white/85 px-4 py-2'
				>
					<Logo className='w-28' />
				</Link>
			</header>
			<main className='gutter flex justify-center pb-12 md:justify-end lg:pr-24'>
				<div className='w-full max-w-md rounded-3xl bg-white p-5 shadow-card sm:p-8'>
					<h1 className='mb-6 text-4xl font-black'>{title}</h1>
					{children}
				</div>
			</main>
		</div>
	);
}
