import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface Props {
	children: ReactNode;
}

export function AuthLayout({ children }: Props) {
	return (
		<div className='relative flex min-h-screen w-full justify-end bg-login-register bg-cover bg-fixed bg-center'>
			<img
				className='pointer-events-none absolute left-0 top-20 h-[550px] w-full'
				src='https://res.cloudinary.com/dnxjwcku6/image/upload/v1713911970/Fichas_i9l8c6.svg'
				alt=''
			/>
			<Link
				to='/'
				className='absolute left-6 top-6 z-10 hidden w-36 md:block'
			>
				<img
					src='https://res.cloudinary.com/dnxjwcku6/image/upload/v1713282432/Group_1000004231logo-min_fvzzlq.png'
					alt='Aware Gaming, ir a la portada'
				/>
			</Link>
			<section className='relative w-full md:mr-[8%] md:w-[480px]'>
				{children}
			</section>
		</div>
	);
}
