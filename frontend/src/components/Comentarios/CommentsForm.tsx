import { Avatar } from '@/components/Avatar/Avatar';
const CommentsForm = () => {
	return (
		<div className='flex w-full'>
			<div className='w-10 h-10 shadow m-1'>
				<Avatar name='Comunidad' />
			</div>
			<form className='flex w-full justify-center'>
				<textarea
					placeholder='Escribe tu comentario aquí...'
					className='w-full rounded-tl-2xl rounded-bl-2xl flex-col justify-start items-start inline-flex pl-4 align-middle'
				></textarea>
				<br />
				<button
					type='submit'
					className=' bg-gray-700 rounded-tr-xl rounded-br-xl border border-gray-700 text-base px-2 text-white font-Nunito'
				>
					Comentar
				</button>
			</form>
		</div>
	);
};

export default CommentsForm;
