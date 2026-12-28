import { Link } from 'react-router';
import chat from '@/assets/images/chat.webp';
import chipsRainMobile from '@/assets/images/chips-rain-mobile.webp';
import chipsRain from '@/assets/images/chips-rain.webp';
import chipsSide from '@/assets/images/chips-side.webp';
import dice from '@/assets/images/dice-scene.webp';
import heroMobile from '@/assets/images/hero-mobile.webp';
import hero from '@/assets/images/hero.webp';
import roulette from '@/assets/images/roulette.webp';
import slot from '@/assets/images/slot.webp';
import { buttonStyles } from '@/components/Button/styles';
import { Footer } from '@/components/Footer/Footer';
import { LossCalculator } from '@/components/LossCalculator/LossCalculator';
import { NavBar } from '@/components/NavBar/NavBar';

const LIMITS = [
	{
		title: 'Pérdida por día',
		value: '200 créditos',
		text: 'La apuesta que podría pasarse del límite no se juega.',
	},
	{
		title: 'Apuesta máxima',
		value: '50 créditos',
		text: 'Bajarla vale en el momento. Subirla tarda 24 horas, para no decidir en caliente.',
	},
	{
		title: 'Tiempo seguido',
		value: '30 minutos',
		text: 'Al llegar, el juego descansa 15 minutos y vos también.',
	},
	{
		title: 'Pausa',
		value: '1, 7 o 30 días',
		text: 'No se puede acortar ni cancelar. El foro y tus estadísticas siguen abiertos.',
	},
];

const GAMES = [
	{
		name: 'Spin Wise',
		text: 'Ruleta europea, con un solo cero. Vuelven 97,3 de cada 100 créditos.',
		image: roulette,
		tone: 'from-blush/70 to-ember/60',
	},
	{
		name: 'Dice Aware',
		text: 'Dos dados. El 7 sale más seguido y es la apuesta que más pierde: vuelven 83,3 de cada 100.',
		image: dice,
		tone: 'from-brand/45 to-blush/60',
	},
	{
		name: 'Slot Care',
		text: 'Tres rodillos sin premios de mentira. Vuelven 91,6 de cada 100 créditos.',
		image: slot,
		tone: 'from-[#abb0eb] to-brand/40',
	},
];

const H2 = 'text-3xl leading-tight font-black sm:text-5xl';

const LandingPage = () => (
	<>
		<title>Aware Gaming · Jugá sabiendo cuánto cuesta</title>
		<NavBar />
		<main>
			<section className='relative isolate overflow-hidden lg:flex lg:min-h-[min(46rem,calc(100svh-4.5rem))] lg:items-center'>
				<picture>
					<source
						media='(min-width: 64rem)'
						srcSet={hero}
						width={1440}
						height={1024}
					/>
					<img
						src={heroMobile}
						alt=''
						width={720}
						height={840}
						fetchPriority='high'
						className='-z-10 h-[46svh] w-full object-cover object-[50%_20%] md:h-[58svh] md:object-[50%_28%] max-lg:mask-b-from-80% lg:absolute lg:inset-0 lg:h-full lg:object-right'
					/>
				</picture>
				<div className='gutter pt-2 pb-10 lg:py-16'>
					<div className='max-w-xl'>
						<h1 className='text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02] font-black'>
							Jugá sabiendo cuánto cuesta
						</h1>
						<p className='mt-5 max-w-md text-lg sm:text-xl'>
							Ruleta, dados y tragamonedas con créditos virtuales. Antes de cada
							apuesta ves la probabilidad de ganar y lo que se pierde en
							promedio.
						</p>
						<div className='mt-8 flex flex-wrap gap-4'>
							<Link
								to='/register'
								className={buttonStyles('glow', 'max-sm:w-full')}
							>
								Crear cuenta
							</Link>
							<a
								href='#cuentas'
								className={buttonStyles('outline', 'max-sm:w-full')}
							>
								Hacer la cuenta
							</a>
						</div>
						<p className='mt-6 text-base font-semibold text-ink-soft lg:max-w-sm'>
							Sin dinero real. Solo para mayores de 18.
						</p>
					</div>
				</div>
			</section>

			<section
				id='cuentas'
				className='relative isolate bg-brand'
			>
				<picture>
					<source
						media='(min-width: 48rem)'
						srcSet={chipsRain}
					/>
					<img
						src={chipsRainMobile}
						alt=''
						loading='lazy'
						className='absolute inset-0 -z-10 size-full object-cover object-left-top'
					/>
				</picture>
				<div className='gutter pt-40 pb-16 sm:pt-56 sm:pb-24'>
					<div className='rounded-3xl bg-white p-5 shadow-card sm:p-10'>
						<h2 className={H2}>Antes de jugar, la cuenta</h2>
						<p className='mt-3 text-lg'>
							Ningún sistema le gana a la matemática. Elegí un ritmo de juego y
							mirá en qué termina.
						</p>
						<div className='mt-8'>
							<LossCalculator />
						</div>
					</div>
				</div>
			</section>

			<section
				id='limites'
				className='gutter py-16 sm:py-24'
			>
				<h2 className={`${H2} max-w-2xl`}>
					Los límites los ponés vos, y se cumplen
				</h2>
				<p className='mt-4 max-w-2xl text-lg'>
					Cada cuenta empieza con estos tres límites, que se pueden cambiar
					cuando quieras. Y si hace falta frenar, está la pausa.
				</p>
				<dl className='mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-8'>
					{LIMITS.map(({ title, value, text }) => (
						<div
							key={title}
							className='border-t-2 border-brand pt-4'
						>
							<dt className='font-semibold'>{title}</dt>
							<dd>
								<strong className='block text-3xl font-black text-brand-deep'>
									{value}
								</strong>
								<span className='mt-2 block text-ink-soft'>{text}</span>
							</dd>
						</div>
					))}
				</dl>
			</section>

			<section
				id='juegos'
				className='bg-brand-soft'
			>
				<div className='gutter py-16 sm:py-24'>
					<h2 className={H2}>Tres juegos, sin letra chica</h2>
					<ul className='mt-10 grid gap-6 md:grid-cols-3'>
						{GAMES.map(({ name, text, image, tone }) => (
							<li
								key={name}
								className='overflow-hidden rounded-3xl bg-white shadow-card'
							>
								<div
									className={`flex aspect-16/10 items-center bg-linear-to-br ${tone} p-4`}
								>
									<img
										src={image}
										alt=''
										loading='lazy'
										className='size-full object-contain'
									/>
								</div>
								<div className='p-6'>
									<h3 className='text-2xl font-black'>{name}</h3>
									<p className='mt-2'>{text}</p>
								</div>
							</li>
						))}
					</ul>
				</div>
			</section>

			<section
				id='comunidad'
				className='relative isolate overflow-hidden'
			>
				<img
					src={chipsSide}
					alt=''
					loading='lazy'
					className='absolute inset-0 -z-10 size-full object-cover object-left'
				/>
				<div className='gutter py-20 sm:py-32'>
					<div className='mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-card sm:p-10 lg:mr-24'>
						<img
							src={chat}
							alt=''
							width={141}
							height={141}
							loading='lazy'
							className='size-20'
						/>
						<h2 className={`${H2} mt-4`}>También se conversa</h2>
						<p className='mt-4 text-lg'>
							En el foro la comunidad comparte experiencias y consejos. Y si el
							juego dejó de ser un juego, hay un equipo de soporte y líneas
							oficiales de ayuda.
						</p>
						<div className='mt-6 flex flex-wrap gap-3'>
							<Link
								to='/register'
								className={buttonStyles('solid', 'max-sm:w-full')}
							>
								Crear cuenta
							</Link>
							<Link
								to='/ayuda'
								className={buttonStyles('outline', 'max-sm:w-full')}
							>
								Dónde pedir ayuda
							</Link>
						</div>
					</div>
				</div>
			</section>
		</main>
		<Footer />
	</>
);

export default LandingPage;
