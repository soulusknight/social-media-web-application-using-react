import { useEffect, useState } from "react";
import { IoCloseSharp } from "react-icons/io5";
import useUpdateUserProfile from "../../hooks/useUpdateUserProfile";

const EditProfileModal = ({ authUser }) => {
	const [formData, setFormData] = useState({
		fullName: "",
		username: "",
		email: "",
		bio: "",
		link: "",
		newPassword: "",
		currentPassword: "",
	});

	const { updateProfile, isUpdatingProfile } = useUpdateUserProfile();

	const handleInputChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	useEffect(() => {
		if (authUser) {
			setFormData({
				fullName: authUser.fullName,
				username: authUser.username,
				email: authUser.email,
				bio: authUser.bio,
				link: authUser.link,
				newPassword: "",
				currentPassword: "",
			});
		}
	}, [authUser]);

	return (
		<>
			<button
				type='button'
				className='border border-[#536471] hover:bg-white/10 text-[#e7e9ea] font-bold text-[15px] rounded-full px-4 py-1.5 transition-colors cursor-pointer'
				onClick={() => document.getElementById("edit_profile_modal").showModal()}
			>
				Edit profile
			</button>
			<dialog id='edit_profile_modal' className='modal'>
				<div className='modal-box bg-black border border-[#2f3336] rounded-2xl p-0 max-w-[600px] overflow-hidden'>
					<form
						onSubmit={(e) => {
							e.preventDefault();
							updateProfile(formData);
						}}
					>
						{/* Modal header */}
						<div className='flex items-center justify-between px-4 py-3 border-b border-[#2f3336]'>
							<div className='flex items-center gap-5'>
								<button
									type='button'
									aria-label='Close'
									onClick={() => document.getElementById("edit_profile_modal").close()}
									className='p-1.5 rounded-full hover:bg-[#181818] text-[#e7e9ea] transition-colors cursor-pointer'
								>
									<IoCloseSharp className='w-5 h-5' />
								</button>
								<h3 className='font-bold text-[20px] text-[#e7e9ea]'>Edit profile</h3>
							</div>
							<button
								type='submit'
								disabled={isUpdatingProfile}
								className='bg-[#eff3f4] hover:bg-[#d7dbdc] text-[#0f1419] font-bold text-[14px] rounded-full px-4 py-1.5 transition-colors disabled:opacity-60 cursor-pointer'
							>
								{isUpdatingProfile ? "Saving..." : "Save"}
							</button>
						</div>

						<div className='p-5 flex flex-col gap-4 max-h-[75vh] overflow-y-auto'>
							<div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
								<div className='rounded-[4px] border border-[#333639] px-3 pt-1.5 pb-2 focus-within:border-[#1d9bf0]'>
									<label className='block text-[12px] text-[#71767b]'>Name</label>
									<input
										type='text'
										className='w-full bg-transparent text-[15px] text-[#e7e9ea] outline-none'
										value={formData.fullName}
										name='fullName'
										onChange={handleInputChange}
									/>
								</div>
								<div className='rounded-[4px] border border-[#333639] px-3 pt-1.5 pb-2 focus-within:border-[#1d9bf0]'>
									<label className='block text-[12px] text-[#71767b]'>Username</label>
									<input
										type='text'
										className='w-full bg-transparent text-[15px] text-[#e7e9ea] outline-none'
										value={formData.username}
										name='username'
										onChange={handleInputChange}
									/>
								</div>
							</div>

							<div className='rounded-[4px] border border-[#333639] px-3 pt-1.5 pb-2 focus-within:border-[#1d9bf0]'>
								<label className='block text-[12px] text-[#71767b]'>Bio</label>
								<textarea
									rows={3}
									className='w-full bg-transparent text-[15px] text-[#e7e9ea] outline-none resize-none'
									value={formData.bio}
									name='bio'
									onChange={handleInputChange}
								/>
							</div>

							<div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
								<div className='rounded-[4px] border border-[#333639] px-3 pt-1.5 pb-2 focus-within:border-[#1d9bf0]'>
									<label className='block text-[12px] text-[#71767b]'>Email</label>
									<input
										type='email'
										className='w-full bg-transparent text-[15px] text-[#e7e9ea] outline-none'
										value={formData.email}
										name='email'
										onChange={handleInputChange}
									/>
								</div>
								<div className='rounded-[4px] border border-[#333639] px-3 pt-1.5 pb-2 focus-within:border-[#1d9bf0]'>
									<label className='block text-[12px] text-[#71767b]'>Website</label>
									<input
										type='text'
										className='w-full bg-transparent text-[15px] text-[#e7e9ea] outline-none'
										value={formData.link}
										name='link'
										onChange={handleInputChange}
									/>
								</div>
							</div>

							<div className='grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#2f3336]'>
								<div className='rounded-[4px] border border-[#333639] px-3 pt-1.5 pb-2 focus-within:border-[#1d9bf0]'>
									<label className='block text-[12px] text-[#71767b]'>Current password</label>
									<input
										type='password'
										className='w-full bg-transparent text-[15px] text-[#e7e9ea] outline-none'
										value={formData.currentPassword}
										name='currentPassword'
										onChange={handleInputChange}
									/>
								</div>
								<div className='rounded-[4px] border border-[#333639] px-3 pt-1.5 pb-2 focus-within:border-[#1d9bf0]'>
									<label className='block text-[12px] text-[#71767b]'>New password</label>
									<input
										type='password'
										className='w-full bg-transparent text-[15px] text-[#e7e9ea] outline-none'
										value={formData.newPassword}
										name='newPassword'
										onChange={handleInputChange}
									/>
								</div>
							</div>
						</div>
					</form>
				</div>
				<form method='dialog' className='modal-backdrop bg-[#5b7083]/40'>
					<button className='outline-none'>close</button>
				</form>
			</dialog>
		</>
	);
};
export default EditProfileModal;
