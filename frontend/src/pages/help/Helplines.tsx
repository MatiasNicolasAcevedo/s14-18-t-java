interface Line {
	name: string;
	/** Como se marca. */
	phone: string;
	text: string;
	sources: { label: string; url: string }[];
}

/** Solo líneas públicas publicadas por el organismo que las atiende. Comprobadas el 2026-12-26. */
const LINES: Line[] = [
	{
		name: 'Sedronar, en todo el país',
		phone: '141',
		text: 'Gratuita y anónima, las 24 horas, todos los días. Atiende consumos problemáticos, también la ludopatía.',
		sources: [
			{
				label: 'argentina.gob.ar',
				url: 'https://www.argentina.gob.ar/salud/sedronar',
			},
			{
				label: 'Nota de Sedronar',
				url: 'https://www.argentina.gob.ar/noticias/la-linea-141-de-la-sedronar-recibio-mas-de-23-mil-llamados-en-lo-que-va-del-2026',
			},
		],
	},
	{
		name: 'Provincia de Buenos Aires',
		phone: '0800-444-4000',
		text: 'Gratuita. Es la línea del Programa de Prevención y Asistencia al Juego Compulsivo, que tiene diez centros: Avellaneda, Bahía Blanca, La Plata, Mar del Plata, Morón, Necochea, Olavarría, Pergamino, Tandil y Vicente López.',
		sources: [
			{
				label: 'loteria.gba.gob.ar',
				url: 'https://loteria.gba.gob.ar/juego-compulsivo',
			},
		],
	},
	{
		name: 'Ciudad de Buenos Aires',
		phone: '0800-666-6006',
		text: 'Gratuita, de lunes a viernes de 9 a 17.',
		sources: [
			{
				label: 'juegosegurolegal.gob.ar',
				url: 'https://juegosegurolegal.gob.ar/?page=preguntas-frecuentes',
			},
			{
				label: 'buenosaires.gob.ar',
				url: 'https://buenosaires.gob.ar/noticias/apuestas-online-un-problema-que-crece-entre-menores-de-edad-parte-ii',
			},
		],
	},
];

const SIGNS = [
	'Jugás más plata o más tiempo del que pensabas.',
	'Volvés a jugar para recuperar lo que perdiste.',
	'Lo ocultás, o te trae problemas con tu gente o en el trabajo.',
	'Intentaste parar y no pudiste.',
];

export const Helplines = () => (
	<>
		<h2 className='text-2xl font-black'>Hablar con alguien</h2>
		<p className='mt-1 text-lg'>
			Son líneas públicas de Argentina, para vos o para alguien cercano. Aware
			Gaming no las atiende.
		</p>
		<ul className='mt-4'>
			{LINES.map(({ name, phone, text, sources }) => (
				<li
					key={phone}
					className='border-t py-4'
				>
					<h3 className='font-bold'>{name}</h3>
					<a
						href={`tel:${phone.replaceAll('-', '')}`}
						aria-label={`Llamar al ${phone}, ${name}`}
						className='inline-block py-1 text-3xl font-black text-brand-deep underline underline-offset-4'
					>
						{phone}
					</a>
					<p>{text}</p>
					<p className='text-sm text-ink-soft'>
						Fuente:
						{sources.map(({ label, url }) => (
							<a
								key={url}
								href={url}
								className='ml-2 inline-block py-1 underline'
							>
								{label}
							</a>
						))}
					</p>
				</li>
			))}
		</ul>
		<h2 className='mt-6 text-2xl font-black'>Señales para prestar atención</h2>
		<ul className='mt-3 flex list-disc flex-col gap-2 pl-6 text-lg marker:text-ember'>
			{SIGNS.map(sign => (
				<li key={sign}>{sign}</li>
			))}
		</ul>
	</>
);
