const ProfileHeaderSkeleton = () => {
	return (
		<div className='flex flex-col w-full'>
			<div className='px-4 py-3 flex items-center gap-6'>
				<div className='skeleton h-5 w-5 rounded-full bg-[#16181c]' />
				<div className='flex flex-col gap-1.5'>
					<div className='skeleton h-4 w-28 rounded-full bg-[#16181c]' />
					<div className='skeleton h-3 w-16 rounded-full bg-[#16181c]' />
				</div>
			</div>
			<div className='skeleton h-[200px] w-full rounded-none bg-[#16181c]' />
			<div className='px-4 flex justify-between items-start'>
				<div className='skeleton h-[134px] w-[134px] rounded-full border-4 border-black -mt-[67px] bg-[#202327]' />
				<div className='skeleton h-9 w-28 rounded-full mt-3 bg-[#16181c]' />
			</div>
			<div className='px-4 py-4 flex flex-col gap-2.5'>
				<div className='skeleton h-5 w-36 rounded-full bg-[#16181c]' />
				<div className='skeleton h-3.5 w-24 rounded-full bg-[#16181c]' />
				<div className='skeleton h-3.5 w-2/3 rounded-full bg-[#16181c] mt-1' />
			</div>
		</div>
	);
};
export default ProfileHeaderSkeleton;
