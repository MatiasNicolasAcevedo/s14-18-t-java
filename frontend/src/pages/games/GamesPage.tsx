import { Link } from 'react-router';
import dice from '@/assets/images/dice-scene.webp';
import roulette from '@/assets/images/roulette.webp';
import slot from '@/assets/images/slot.webp';
import { PlayStatus } from '@/games/PlayStatus';
import { useGetLimitsQuery, useGetOddsQuery } from '@/services/api';
import type { GameType, Odds } from '@/types/play';

const GAMES: {
	type: GameType;
	to: string;
	name: string;
	text: string;
	image: string;
	tone: string;
}[] = [
	{
		type: 'ROULETTE',
		to: 'ruleta',
		name: 'Spin Wise',
		text: 'Ruleta europea',
		image: roulette,
		tone: 'from-blush/70 to-ember/60',
	},
	{
		type: 'DICE',
		to: 'dados',
		name: 'Dice Aware',
		text: 'Dos dados, por la suma o uno por uno',
		image: dice,
		tone: 'from-brand/45 to-blush/60',
	},
	{
		type: 'SLOT',
		to: 'slot',
		name: 'Slot Care',
		text: 'Tragamonedas de una línea',
		image: slot,
		tone: 'from-[#abb0eb] to-brand/40',
	},
];

/** «2,7» si todas las apuestas pierden lo mismo; «2,8 a 16,7» si depende de cuál se elija. */
function lossRange(odds: Odds[]) {
	const losses = odds.map(({ lossPer100 }) => lossPer100);
	return [...new Set([Math.min(...losses), Math.max(...losses)])]
		.map(loss => loss.toLocaleString('es-AR'))
		.join(' a ');
}

export default function GamesPage() {
	const { data: limits } = useGetLimitsQuery();
	const { data: odds } = useGetOddsQuery();
	return (
		<>
			<title>Juegos · Aware Gaming</title>
			<h1 className='mb-5 text-4xl font-black sm:text-5xl'>Juegos</h1>
			{limits && <PlayStatus limits={limits} />}
			<ul className='mt-6 grid gap-5 md:grid-cols-3'>
				{GAMES.map(({ type, to, name, text, image, tone }) => (
					<li
						key={type}
						className='relative overflow-hidden rounded-3xl bg-white shadow-card transition-transform has-focus-visible:outline-3 has-focus-visible:outline-brand-deep motion-safe:hover:-translate-y-1'
					>
						<div className={`aspect-16/10 bg-linear-to-br p-4 ${tone}`}>
							<img
								src={image}
								alt=''
								className='size-full object-contain'
							/>
						</div>
						<div className='p-5'>
							<h2 className='text-2xl font-black'>
								<Link
									to={to}
									className='outline-none after:absolute after:inset-0'
								>
									{name}
								</Link>
							</h2>
							<p>{text}</p>
							{odds && (
								<p className='mt-3 text-ink-soft'>
									Cada 100 créditos se pierden{' '}
									<b className='text-ember-deep'>{lossRange(odds[type])}</b> en
									promedio.
								</p>
							)}
						</div>
					</li>
				))}
			</ul>
		</>
	);
}
