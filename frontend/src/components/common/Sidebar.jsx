import XSvg from "../svgs/X";

import { GoHome, GoHomeFill } from "react-icons/go";
import { IoNotifications, IoNotificationsOutline, IoSearch, IoSearchOutline } from "react-icons/io5";
import { FaRegUser, FaUser } from "react-icons/fa6";
import { RiQuillPenLine } from "react-icons/ri";
import { BiLogOut } from "react-icons/bi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

const Sidebar = () => {
	const queryClient = useQueryClient();
	const { pathname } = useLocation();
	const navigate = useNavigate();

	const { mutate: logout } = useMutation({
		mutationFn: async () => {
			const res = await fetch("/api/auth/logout", {
				method: "POST",
			});
			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error || "Something went wrong");
			}
			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["authUser"] });
		},
		onError: () => {
			toast.error("Logout failed");
		},
	});

	const { data: authUser } = useQuery({ queryKey: ["authUser"] });

	const profilePath = `/profile/${authUser?.username}`;
	const navItems = [
		{
			label: "Home",
			to: "/",
			isActive: pathname === "/",
			ActiveIcon: GoHomeFill,
			Icon: GoHome,
		},
		{
			label: "Explore",
			to: "/explore",
			isActive: pathname === "/explore",
			ActiveIcon: IoSearch,
			Icon: IoSearchOutline,
		},
		{
			label: "Notifications",
			to: "/notifications",
			isActive: pathname === "/notifications",
			ActiveIcon: IoNotifications,
			Icon: IoNotificationsOutline,
		},
		{
			label: "Profile",
			to: profilePath,
			isActive: pathname.startsWith("/profile"),
			ActiveIcon: FaUser,
			Icon: FaRegUser,
		},
	];

	const handleFocusComposer = () => {
		if (pathname !== "/") {
			navigate("/");
			setTimeout(() => {
				document.getElementById("create-post-textarea")?.focus();
			}, 100);
		} else {
			document.getElementById("create-post-textarea")?.focus();
			window.scrollTo({ top: 0, behavior: "smooth" });
		}
	};

	return (
		<>
			{/* Desktop / Tablet Left Navigation Rail */}
			<aside className='hidden sm:flex flex-col justify-between sticky top-0 h-screen w-[68px] xl:w-[275px] px-2 xl:px-3 py-2 shrink-0 select-none'>
				<div className='flex flex-col items-center xl:items-start gap-1'>
					<Link
						to='/'
						aria-label='X Home'
						className='w-12 h-12 rounded-full flex items-center justify-center hover:bg-[#181818] transition-colors'
					>
						<XSvg className='w-7 h-7 fill-[#e7e9ea]' />
					</Link>

					<nav className='flex flex-col gap-1 w-full mt-1'>
						{navItems.map(({ label, to, isActive, ActiveIcon, Icon }) => {
							const IconComp = isActive ? ActiveIcon : Icon;
							return (
								<Link
									key={label}
									to={to}
									className='group flex items-center justify-center xl:justify-start w-full'
								>
									<span className='inline-flex items-center gap-5 px-3 py-3 rounded-full group-hover:bg-[#181818] transition-colors'>
										<IconComp className='w-7 h-7 text-[#e7e9ea]' />
										<span
											className={`hidden xl:inline text-[20px] leading-6 ${
												isActive ? "font-bold text-[#e7e9ea]" : "font-normal text-[#e7e9ea]"
											}`}
										>
											{label}
										</span>
									</span>
								</Link>
							);
						})}
					</nav>

					<button
						type='button'
						onClick={handleFocusComposer}
						className='mt-3 w-12 h-12 xl:w-[90%] xl:h-[52px] rounded-full bg-[#1d9bf0] hover:bg-[#1a8cd8] text-white font-bold text-[17px] flex items-center justify-center shadow-sm transition-colors cursor-pointer'
						aria-label='Create post'
					>
						<RiQuillPenLine className='w-6 h-6 xl:hidden' />
						<span className='hidden xl:inline'>Post</span>
					</button>
				</div>

				{authUser && (
					<div className='mb-3 w-full'>
						<div className='flex items-center justify-center xl:justify-between gap-3 p-2.5 rounded-full hover:bg-[#181818] transition-colors'>
							<Link
								to={profilePath}
								className='flex items-center gap-3 min-w-0 flex-1 justify-center xl:justify-start'
							>
								<img
									src={authUser?.profileImg || "/avatar-placeholder.png"}
									alt={authUser?.fullName}
									className='w-10 h-10 rounded-full object-cover shrink-0 bg-[#16181c]'
								/>
								<div className='hidden xl:flex flex-col min-w-0'>
									<span className='text-[15px] font-bold text-[#e7e9ea] truncate leading-5'>
										{authUser?.fullName}
									</span>
									<span className='text-[15px] text-[#71767b] truncate leading-5'>
										@{authUser?.username}
									</span>
								</div>
							</Link>
							<button
								type='button'
								onClick={() => logout()}
								title={`Log out @${authUser?.username}`}
								aria-label='Log out'
								className='hidden xl:flex items-center justify-center p-2 rounded-full text-[#71767b] hover:text-[#e7e9ea] hover:bg-white/10 transition-colors cursor-pointer'
							>
								<BiLogOut className='w-5 h-5' />
							</button>
						</div>
					</div>
				)}
			</aside>

			{/* Mobile Bottom Navigation Bar */}
			<nav className='sm:hidden fixed bottom-0 inset-x-0 z-30 bg-black/90 backdrop-blur-md border-t border-[#2f3336] flex items-center justify-around py-2 px-4'>
				{navItems.map(({ label, to, isActive, ActiveIcon, Icon }) => {
					const IconComp = isActive ? ActiveIcon : Icon;
					return (
						<Link
							key={label}
							to={to}
							aria-label={label}
							className='p-2.5 rounded-full hover:bg-[#181818] transition-colors'
						>
							<IconComp className='w-6 h-6 text-[#e7e9ea]' />
						</Link>
					);
				})}
				{authUser && (
					<button
						type='button'
						onClick={() => logout()}
						aria-label='Log out'
						className='p-2.5 rounded-full text-[#71767b] hover:text-[#e7e9ea] hover:bg-[#181818] transition-colors'
					>
						<BiLogOut className='w-6 h-6' />
					</button>
				)}
			</nav>
		</>
	);
};
export default Sidebar;
