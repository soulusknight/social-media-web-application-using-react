import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Posts from "../../components/common/Posts";
import ProfileHeaderSkeleton from "../../components/skeletons/ProfileHeaderSkeleton";
import EditProfileModal from "./EditProfileModal";

import { FaArrowLeft } from "react-icons/fa6";
import { IoCalendarOutline } from "react-icons/io5";
import { FaLink } from "react-icons/fa";
import { MdOutlineCameraAlt } from "react-icons/md";
import { useQuery } from "@tanstack/react-query";
import { formatMemberSinceDate } from "../../utils/date";

import useFollow from "../../hooks/useFollow";
import useUpdateUserProfile from "../../hooks/useUpdateUserProfile";

const ProfilePage = () => {
	const [coverImg, setCoverImg] = useState(null);
	const [profileImg, setProfileImg] = useState(null);
	const [feedType, setFeedType] = useState("posts");

	const coverImgRef = useRef(null);
	const profileImgRef = useRef(null);

	const { username } = useParams();

	const { follow, isPending } = useFollow();
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });

	const {
		data: user,
		isLoading,
		refetch,
		isRefetching,
	} = useQuery({
		queryKey: ["userProfile"],
		queryFn: async () => {
			const res = await fetch(`/api/users/profile/${username}`);
			const data = await res.json();
			if (!res.ok) {
				throw new Error(data.error || "Something went wrong");
			}
			return data;
		},
	});

	const { isUpdatingProfile, updateProfile } = useUpdateUserProfile();

	const isMyProfile = authUser._id === user?._id;
	const memberSinceDate = formatMemberSinceDate(user?.createdAt);
	const amIFollowing = authUser?.following.includes(user?._id);

	const handleImgChange = (e, state) => {
		const file = e.target.files[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = () => {
				state === "coverImg" && setCoverImg(reader.result);
				state === "profileImg" && setProfileImg(reader.result);
			};
			reader.readAsDataURL(file);
		}
	};

	useEffect(() => {
		refetch();
	}, [username, refetch]);

	const profileLink = user?.link
		? user.link.startsWith("http://") || user.link.startsWith("https://")
			? user.link
			: `https://${user.link}`
		: "";

	const tabs = [
		{ id: "posts", label: "Posts" },
		{ id: "likes", label: "Likes" },
	];

	return (
		<main className='w-full max-w-[600px] border-x border-[#2f3336] min-h-screen'>
			{(isLoading || isRefetching) && <ProfileHeaderSkeleton />}
			{!isLoading && !isRefetching && !user && (
				<div className='text-center py-16 px-4'>
					<p className='text-[22px] font-extrabold text-[#e7e9ea]'>This account doesn’t exist</p>
					<p className='text-[15px] text-[#71767b] mt-1'>Try searching for another.</p>
				</div>
			)}

			{!isLoading && !isRefetching && user && (
				<div className='flex flex-col'>
					{/* Sticky top header */}
					<div className='sticky top-0 z-20 flex items-center gap-6 px-4 py-1.5 bg-black/75 backdrop-blur-md'>
						<Link
							to='/'
							aria-label='Back to home'
							className='p-2 -ml-2 rounded-full hover:bg-[#181818] text-[#e7e9ea] transition-colors'
						>
							<FaArrowLeft className='w-4 h-4' />
						</Link>
						<div className='flex flex-col min-w-0'>
							<h1 className='font-bold text-[20px] text-[#e7e9ea] leading-6 truncate'>
								{user?.fullName}
							</h1>
							<span className='text-[13px] text-[#71767b]'>@{user?.username}</span>
						</div>
					</div>

					{/* Cover banner */}
					<div className='relative h-[200px] bg-[#333639] group/cover overflow-hidden'>
						<img
							src={coverImg || user?.coverImg || "/cover.png"}
							className='h-full w-full object-cover'
							alt='cover image'
						/>
						{isMyProfile && (
							<button
								type='button'
								aria-label='Edit cover photo'
								onClick={() => coverImgRef.current.click()}
								className='absolute inset-0 m-auto w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover/cover:opacity-100 transition-opacity cursor-pointer'
							>
								<MdOutlineCameraAlt className='w-5 h-5' />
							</button>
						)}

						<input
							type='file'
							hidden
							accept='image/*'
							ref={coverImgRef}
							onChange={(e) => handleImgChange(e, "coverImg")}
						/>
						<input
							type='file'
							hidden
							accept='image/*'
							ref={profileImgRef}
							onChange={(e) => handleImgChange(e, "profileImg")}
						/>
					</div>

					{/* Avatar + Action Row */}
					<div className='px-4 flex justify-between items-start'>
						<div className='relative -mt-[67px] w-[134px] h-[134px] rounded-full border-4 border-black bg-black overflow-hidden group/avatar shrink-0'>
							<img
								src={profileImg || user?.profileImg || "/avatar-placeholder.png"}
								alt={user?.fullName}
								className='w-full h-full object-cover'
							/>
							{isMyProfile && (
								<button
									type='button'
									aria-label='Edit profile photo'
									onClick={() => profileImgRef.current.click()}
									className='absolute inset-0 m-auto w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer'
								>
									<MdOutlineCameraAlt className='w-5 h-5' />
								</button>
							)}
						</div>

						<div className='pt-3 flex items-center gap-2'>
							{isMyProfile && <EditProfileModal authUser={authUser} />}
							{!isMyProfile && (
								<button
									type='button'
									onClick={() => follow(user?._id)}
									className={`rounded-full font-bold text-[15px] px-5 py-1.5 transition-colors cursor-pointer ${
										amIFollowing
											? "border border-[#536471] text-[#e7e9ea] hover:border-[#f4212e]/50 hover:bg-[#f4212e]/10 hover:text-[#f4212e]"
											: "bg-[#eff3f4] hover:bg-[#d7dbdc] text-[#0f1419]"
									}`}
								>
									{isPending ? "Loading..." : amIFollowing ? "Following" : "Follow"}
								</button>
							)}
							{(coverImg || profileImg) && (
								<button
									type='button'
									className='bg-[#1d9bf0] hover:bg-[#1a8cd8] text-white font-bold text-[14px] rounded-full px-4 py-1.5 transition-colors cursor-pointer'
									onClick={async () => {
										await updateProfile({ coverImg, profileImg });
										setProfileImg(null);
										setCoverImg(null);
									}}
								>
									{isUpdatingProfile ? "Saving..." : "Save photos"}
								</button>
							)}
						</div>
					</div>

					{/* User Details */}
					<div className='flex flex-col gap-3 mt-3 px-4'>
						<div>
							<h2 className='font-extrabold text-[20px] text-[#e7e9ea] leading-6'>
								{user?.fullName}
							</h2>
							<p className='text-[15px] text-[#71767b]'>@{user?.username}</p>
						</div>

						{user?.bio && (
							<p className='text-[15px] text-[#e7e9ea] leading-5 whitespace-pre-wrap'>
								{user.bio}
							</p>
						)}

						<div className='flex gap-x-4 gap-y-1 flex-wrap text-[15px] text-[#71767b]'>
							{user?.link && (
								<div className='flex gap-1.5 items-center'>
									<FaLink className='w-3.5 h-3.5' />
									<a
										href={profileLink}
										target='_blank'
										rel='noreferrer'
										className='text-[#1d9bf0] hover:underline truncate max-w-[260px]'
									>
										{user.link}
									</a>
								</div>
							)}
							<div className='flex gap-1.5 items-center'>
								<IoCalendarOutline className='w-4 h-4' />
								<span>{memberSinceDate}</span>
							</div>
						</div>

						<div className='flex gap-5 text-[14px]'>
							<div className='flex gap-1 items-center'>
								<span className='font-bold text-[#e7e9ea]'>{user?.following.length}</span>
								<span className='text-[#71767b]'>Following</span>
							</div>
							<div className='flex gap-1 items-center'>
								<span className='font-bold text-[#e7e9ea]'>{user?.followers.length}</span>
								<span className='text-[#71767b]'>Followers</span>
							</div>
						</div>
					</div>

					{/* Profile Feed Tabs */}
					<div className='flex w-full border-b border-[#2f3336] mt-4'>
						{tabs.map((tab) => {
							const active = feedType === tab.id;
							return (
								<button
									key={tab.id}
									type='button'
									onClick={() => setFeedType(tab.id)}
									className='flex-1 h-[53px] flex items-center justify-center hover:bg-white/[0.05] transition-colors relative cursor-pointer'
								>
									<span
										className={`text-[15px] ${
											active ? "font-bold text-[#e7e9ea]" : "font-medium text-[#71767b]"
										}`}
									>
										{tab.label}
									</span>
									{active && (
										<div className='absolute bottom-0 h-1 w-14 rounded-full bg-[#1d9bf0]' />
									)}
								</button>
							);
						})}
					</div>
				</div>
			)}

			<Posts feedType={feedType} username={username} userId={user?._id} />
		</main>
	);
};
export default ProfilePage;
