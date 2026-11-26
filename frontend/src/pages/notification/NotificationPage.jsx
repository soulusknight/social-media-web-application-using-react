import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import LoadingSpinner from "../../components/common/LoadingSpinner";

import { IoSettingsOutline } from "react-icons/io5";
import { FaUser } from "react-icons/fa";
import { FaHeart } from "react-icons/fa6";

const NotificationPage = () => {
	const queryClient = useQueryClient();
	const { data: notifications, isLoading } = useQuery({
		queryKey: ["notifications"],
		queryFn: async () => {
			const res = await fetch("/api/notifications");
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Something went wrong");
			return data;
		},
	});

	const { mutate: deleteNotifications } = useMutation({
		mutationFn: async () => {
			const res = await fetch("/api/notifications", {
				method: "DELETE",
			});
			const data = await res.json();

			if (!res.ok) throw new Error(data.error || "Something went wrong");
			return data;
		},
		onSuccess: () => {
			toast.success("Notifications cleared");
			queryClient.invalidateQueries({ queryKey: ["notifications"] });
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	return (
		<main className='w-full max-w-[600px] border-x border-[#2f3336] min-h-screen'>
			<div className='sticky top-0 z-20 flex justify-between items-center px-4 py-3 bg-black/75 backdrop-blur-md border-b border-[#2f3336]'>
				<h1 className='font-bold text-[20px] text-[#e7e9ea]'>Notifications</h1>
				<div className='dropdown dropdown-end'>
					<button
						type='button'
						tabIndex={0}
						aria-label='Notification settings'
						className='p-2 -mr-2 rounded-full hover:bg-[#181818] text-[#e7e9ea] transition-colors cursor-pointer'
					>
						<IoSettingsOutline className='w-5 h-5' />
					</button>
					<ul
						tabIndex={0}
						className='dropdown-content z-[30] menu p-1.5 shadow-xl bg-black border border-[#2f3336] rounded-xl w-52 mt-1'
					>
						<li>
							<button
								type='button'
								onClick={() => deleteNotifications()}
								className='text-[14px] text-[#f4212e] hover:bg-[#f4212e]/10 rounded-lg font-medium'
							>
								Clear all notifications
							</button>
						</li>
					</ul>
				</div>
			</div>

			{isLoading && (
				<div className='flex justify-center py-16 items-center'>
					<LoadingSpinner size='lg' />
				</div>
			)}

			{!isLoading && notifications?.length === 0 && (
				<div className='text-center py-16 px-6'>
					<p className='text-[22px] font-extrabold text-[#e7e9ea]'>Nothing to see here — yet</p>
					<p className='text-[15px] text-[#71767b] mt-1'>
						Likes, follows, and replies will show up right here.
					</p>
				</div>
			)}

			{notifications?.map((notification) => (
				<Link
					key={notification._id}
					to={`/profile/${notification.from.username}`}
					className='flex gap-3 px-4 py-3.5 border-b border-[#2f3336] hover:bg-white/[0.03] transition-colors items-start'
				>
					<div className='w-8 flex justify-end pt-1 shrink-0'>
						{notification.type === "follow" && <FaUser className='w-6 h-6 text-[#1d9bf0]' />}
						{notification.type === "like" && <FaHeart className='w-6 h-6 text-[#f91880]' />}
					</div>
					<div className='flex flex-col gap-2 min-w-0'>
						<img
							src={notification.from.profileImg || "/avatar-placeholder.png"}
							alt={notification.from.username}
							className='w-8 h-8 rounded-full object-cover bg-[#16181c]'
						/>
						<p className='text-[15px] text-[#e7e9ea]'>
							<span className='font-bold hover:underline'>@{notification.from.username}</span>{" "}
							<span className='text-[#71767b]'>
								{notification.type === "follow" ? "followed you" : "liked your post"}
							</span>
						</p>
					</div>
				</Link>
			))}
		</main>
	);
};
export default NotificationPage;
