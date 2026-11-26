import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FiRefreshCw } from "react-icons/fi";

import UserSearchBar from "../../components/common/UserSearchBar";
import RightPanelSkeleton from "../../components/skeletons/RightPanelSkeleton";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import useFollow from "../../hooks/useFollow";

const TRENDS = [
	{ category: "Technology · Trending", topic: "Open Source AI", posts: "48.2K posts" },
	{ category: "Design · Trending", topic: "Lights Out UI", posts: "19.4K posts" },
	{ category: "Web Dev · Trending", topic: "React & Tailwind", posts: "31.8K posts" },
];

const ExplorePage = () => {
	const {
		data: suggestedUsers,
		isLoading,
		isFetching,
		refetch,
	} = useQuery({
		queryKey: ["suggestedUsers", "explore"],
		queryFn: async () => {
			const res = await fetch("/api/users/suggested?limit=8");
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Failed to load suggestions");
			return data;
		},
	});

	const { follow, isPending } = useFollow();

	return (
		<main className='w-full max-w-[600px] border-x border-[#2f3336] min-h-screen'>
			{/* Sticky Search Bar */}
			<div className='sticky top-0 z-20 px-4 py-2.5 bg-black/80 backdrop-blur-md border-b border-[#2f3336]'>
				<UserSearchBar placeholder='Search users by name or @username' variant='inline' />
			</div>

			{/* Suggestions for you */}
			<section className='border-b border-[#2f3336]'>
				<div className='flex items-center justify-between px-4 py-3'>
					<div>
						<h1 className='text-[20px] font-extrabold text-[#e7e9ea]'>Suggestions for you</h1>
						<p className='text-[13px] text-[#71767b]'>Accounts you might like to follow</p>
					</div>
					<button
						type='button'
						onClick={() => refetch()}
						disabled={isFetching}
						aria-label='Refresh suggestions'
						className='p-2 rounded-full text-[#71767b] hover:text-[#1d9bf0] hover:bg-[#1d9bf0]/10 transition-colors cursor-pointer'
					>
						<FiRefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
					</button>
				</div>

				{isLoading && (
					<div className='px-4 pb-4 flex flex-col gap-3'>
						<RightPanelSkeleton />
						<RightPanelSkeleton />
						<RightPanelSkeleton />
					</div>
				)}

				{!isLoading && suggestedUsers?.length === 0 && (
					<div className='px-4 pb-6 text-[14px] text-[#71767b]'>
						You&apos;re following everyone available right now!
					</div>
				)}

				{!isLoading &&
					suggestedUsers?.map((user) => (
						<Link
							key={user._id}
							to={`/profile/${user.username}`}
							className='flex items-start justify-between gap-3 px-4 py-3.5 hover:bg-white/[0.03] transition-colors border-t border-[#2f3336]/50'
						>
							<div className='flex gap-3 min-w-0 flex-1'>
								<img
									src={user.profileImg || "/avatar-placeholder.png"}
									alt={user.fullName}
									className='w-11 h-11 rounded-full object-cover shrink-0 bg-[#202327]'
								/>
								<div className='flex flex-col min-w-0'>
									<span className='font-bold text-[15px] text-[#e7e9ea] hover:underline truncate leading-5'>
										{user.fullName}
									</span>
									<span className='text-[14px] text-[#71767b] truncate leading-5'>
										@{user.username}
									</span>
									{user.bio && (
										<p className='text-[14px] text-[#e7e9ea]/90 mt-1 line-clamp-2'>
											{user.bio}
										</p>
									)}
								</div>
							</div>
							<button
								type='button'
								onClick={(e) => {
									e.preventDefault();
									follow(user._id);
								}}
								className='bg-[#eff3f4] hover:bg-[#d7dbdc] text-[#0f1419] font-bold text-[14px] px-4 py-1.5 rounded-full shrink-0 transition-colors cursor-pointer'
							>
								{isPending ? <LoadingSpinner size='sm' /> : "Follow"}
							</button>
						</Link>
					))}
			</section>

			{/* What's happening */}
			<section>
				<h2 className='text-[20px] font-extrabold text-[#e7e9ea] px-4 py-3'>
					{"What's"} happening
				</h2>
				{TRENDS.map((item) => (
					<div
						key={item.topic}
						className='px-4 py-3.5 border-t border-[#2f3336]/50 hover:bg-white/[0.03] transition-colors'
					>
						<p className='text-[13px] text-[#71767b]'>{item.category}</p>
						<p className='text-[15px] font-bold text-[#e7e9ea] mt-0.5'>{item.topic}</p>
						<p className='text-[13px] text-[#71767b] mt-0.5'>{item.posts}</p>
					</div>
				))}
			</section>
		</main>
	);
};
export default ExplorePage;
