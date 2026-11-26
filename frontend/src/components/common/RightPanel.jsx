import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FiRefreshCw } from "react-icons/fi";

import useFollow from "../../hooks/useFollow";

import RightPanelSkeleton from "../skeletons/RightPanelSkeleton";
import LoadingSpinner from "./LoadingSpinner";
import UserSearchBar from "./UserSearchBar";

const TRENDS = [
	{ category: "Technology · Trending", topic: "Open Source AI", posts: "48.2K posts" },
	{ category: "Design · Trending", topic: "Lights Out UI", posts: "19.4K posts" },
	{ category: "Web Dev · Trending", topic: "React & Tailwind", posts: "31.8K posts" },
];

const RightPanel = () => {
	const {
		data: suggestedUsers,
		isLoading,
		isFetching,
		refetch,
	} = useQuery({
		queryKey: ["suggestedUsers"],
		queryFn: async () => {
			const res = await fetch("/api/users/suggested?limit=4");
			const data = await res.json();
			if (!res.ok) {
				throw new Error(data.error || "Something went wrong!");
			}
			return data;
		},
	});

	const { follow, isPending } = useFollow();

	return (
		<aside className='hidden lg:block w-[350px] pl-7 pr-2 shrink-0'>
			<div className='sticky top-0 pt-1.5 pb-6 flex flex-col gap-4'>
				{/* Live User Search */}
				<div className='sticky top-0 bg-black pt-1 pb-1.5 z-20'>
					<UserSearchBar placeholder='Search users' variant='dropdown' />
				</div>

				{/* Suggestions for you */}
				<div className='bg-[#16181c] rounded-2xl border border-[#2f3336]/60 overflow-hidden'>
					<div className='flex items-center justify-between px-4 py-3'>
						<h2 className='text-[20px] font-extrabold text-[#e7e9ea]'>
							Suggestions for you
						</h2>
						<button
							type='button'
							onClick={() => refetch()}
							disabled={isFetching}
							aria-label='Refresh suggestions'
							className='p-1.5 rounded-full text-[#71767b] hover:text-[#1d9bf0] hover:bg-[#1d9bf0]/10 transition-colors cursor-pointer'
						>
							<FiRefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
						</button>
					</div>

					<div className='flex flex-col'>
						{isLoading && (
							<div className='px-4 pb-3 flex flex-col gap-3'>
								<RightPanelSkeleton />
								<RightPanelSkeleton />
								<RightPanelSkeleton />
							</div>
						)}

						{!isLoading && suggestedUsers?.length === 0 && (
							<p className='px-4 pb-4 text-[14px] text-[#71767b]'>
								You&apos;re all caught up on suggestions.
							</p>
						)}

						{!isLoading &&
							suggestedUsers?.map((user) => (
								<Link
									to={`/profile/${user.username}`}
									className='flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors'
									key={user._id}
								>
									<div className='flex gap-3 items-center min-w-0'>
										<img
											src={user.profileImg || "/avatar-placeholder.png"}
											alt={user.fullName}
											className='w-10 h-10 rounded-full object-cover shrink-0 bg-[#202327]'
										/>
										<div className='flex flex-col min-w-0'>
											<span className='font-bold text-[15px] text-[#e7e9ea] hover:underline truncate leading-5'>
												{user.fullName}
											</span>
											<span className='text-[15px] text-[#71767b] truncate leading-5'>
												@{user.username}
											</span>
										</div>
									</div>
									<button
										type='button'
										className='bg-[#eff3f4] hover:bg-[#d7dbdc] text-[#0f1419] font-bold text-[14px] px-4 py-1.5 rounded-full shrink-0 transition-colors cursor-pointer'
										onClick={(e) => {
											e.preventDefault();
											follow(user._id);
										}}
									>
										{isPending ? <LoadingSpinner size='sm' /> : "Follow"}
									</button>
								</Link>
							))}

						<Link
							to='/explore'
							className='px-4 py-3 text-[15px] text-[#1d9bf0] hover:bg-white/[0.03] transition-colors'
						>
							Show more
						</Link>
					</div>
				</div>

				{/* What's happening */}
				<div className='bg-[#16181c] rounded-2xl border border-[#2f3336]/60 overflow-hidden'>
					<h2 className='text-[20px] font-extrabold text-[#e7e9ea] px-4 py-3'>
						{"What's"} happening
					</h2>
					<div className='flex flex-col'>
						{TRENDS.map((item) => (
							<div
								key={item.topic}
								className='px-4 py-3 hover:bg-white/[0.03] transition-colors'
							>
								<p className='text-[13px] text-[#71767b] leading-4'>{item.category}</p>
								<p className='text-[15px] font-bold text-[#e7e9ea] mt-0.5'>{item.topic}</p>
								<p className='text-[13px] text-[#71767b] mt-0.5'>{item.posts}</p>
							</div>
						))}
					</div>
				</div>

				<p className='px-4 text-[13px] text-[#71767b] leading-4'>
					Terms of Service · Privacy Policy · Cookie Policy · Accessibility · © {new Date().getFullYear()} X Corp.
				</p>
			</div>
		</aside>
	);
};
export default RightPanel;
