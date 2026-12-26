import { Avatar } from '@/components/Avatar/Avatar';
import { Button } from '@/components/Button/Button';
import { useGetProfileQuery } from '@/services/api';
import { useAppDispatch } from '@/store';
import { signedOut } from '@/store/session/slice';
import { PasswordForm } from './PasswordForm';
import { ProfileForm } from './ProfileForm';

export default function AccountPage() {
	const dispatch = useAppDispatch();
	const { data: user } = useGetProfileQuery();
	if (!user) return null;

	return (
		<>
			<title>Tu cuenta · Aware Gaming</title>
			<div className='mb-6 flex flex-wrap items-center gap-4'>
				<div className='size-16 text-2xl'>
					<Avatar name={user.firstName} />
				</div>
				<div className='min-w-0 flex-1'>
					<h1 className='wrap-anywhere text-3xl font-black sm:text-4xl'>
						{user.firstName} {user.lastName}
					</h1>
					<p className='wrap-anywhere'>{user.email}</p>
				</div>
				<Button
					variant='outline'
					className='max-sm:w-full'
					onClick={() => dispatch(signedOut())}
				>
					Cerrar sesión
				</Button>
			</div>
			<div className='grid items-start gap-5 md:grid-cols-2'>
				<ProfileForm user={user} />
				<PasswordForm userId={user.idUser} />
			</div>
		</>
	);
}
