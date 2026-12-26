import { PublicPage } from '@/components/PublicPage/PublicPage';

const TERMS = [
	{
		title: 'Quién puede usarlo',
		text: 'Personas mayores de 18 años. Cada persona usa su propia cuenta y es responsable de su contraseña.',
	},
	{
		title: 'Los créditos no son dinero',
		text: 'Son virtuales. No se compran, no se venden, no se retiran y no se cambian por premios. Cada cuenta recibe 1000 al registrarse y 100 por día.',
	},
	{
		title: 'Límites y pausas',
		text: 'Bajar un límite vale en el momento y subirlo tarda 24 horas. Una pausa no se puede acortar ni cancelar.',
	},
	{
		title: 'Comunidad',
		text: 'En el foro no se publican insultos, datos de otras personas ni invitaciones a apostar con dinero. El equipo puede borrar lo que no cumpla.',
	},
	{
		title: 'Tus datos',
		text: 'Se guardan los datos del registro, tus jugadas y lo que escribís. Se usan para que la app funcione y no se comparten con nadie. Es un proyecto de portfolio: no cargues información sensible.',
	},
];

export const TermsPage = () => (
	<PublicPage title='Condiciones de uso'>
		{TERMS.map(({ title, text }) => (
			<section
				key={title}
				className='mt-8'
			>
				<h2 className='text-xl font-extrabold'>{title}</h2>
				<p className='mt-1 text-lg'>{text}</p>
			</section>
		))}
	</PublicPage>
);
