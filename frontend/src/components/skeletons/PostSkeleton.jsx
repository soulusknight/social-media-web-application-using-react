const PostSkeleton = () => {
	return (
		<div className='flex gap-3 w-full px-4 py-3.5 border-b border-[#2f3336]'>
			<div className='skeleton w-10 h-10 rounded-full shrink-0 bg-[#16181c]' />
			<div className='flex flex-col gap-2.5 flex-1'>
				<div className='flex gap-2 items-center'>
					<div className='skeleton h-3 w-24 rounded-full bg-[#16181c]' />
					<div className='skeleton h-3 w-16 rounded-full bg-[#16181c]' />
				</div>
				<div className='skeleton h-3 w-full rounded-full bg-[#16181c]' />
				<div className='skeleton h-3 w-4/5 rounded-full bg-[#16181c]' />
				<div className='skeleton h-44 w-full rounded-2xl bg-[#16181c] mt-1' />
			</div>
		</div>
	);
};
export default PostSkeleton;
