const RightPanelSkeleton = () => {
	return (
		<div className='flex items-center justify-between gap-3 py-1.5'>
			<div className='flex gap-3 items-center'>
				<div className='skeleton w-10 h-10 rounded-full shrink-0 bg-[#202327]' />
				<div className='flex flex-col gap-1.5'>
					<div className='skeleton h-3.5 w-24 rounded-full bg-[#202327]' />
					<div className='skeleton h-3 w-16 rounded-full bg-[#202327]' />
				</div>
			</div>
			<div className='skeleton h-8 w-16 rounded-full bg-[#202327]' />
		</div>
	);
};
export default RightPanelSkeleton;
