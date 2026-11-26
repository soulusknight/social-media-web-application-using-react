import {
	FaRegComment,
	FaRegHeart,
	FaHeart,
	FaRegBookmark,
	FaBookmark,
	FaTrash,
} from "react-icons/fa";
import { BiRepost } from "react-icons/bi";
import { IoAddCircleOutline, IoCloseSharp } from "react-icons/io5";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import LoadingSpinner from "./LoadingSpinner";
import { formatPostDate } from "../../utils/date";

const Post = ({ post }) => {
	const [comment, setComment] = useState("");
	const [bookmarked, setBookmarked] = useState(false);
	const navigate = useNavigate();
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });
	const queryClient = useQueryClient();
	const postOwner = post.user;
	const isLiked = post.likes.includes(authUser._id);
	const isMyPost = authUser._id === post.user._id;
	const formattedDate = formatPostDate(post.createdAt);
	const threadCount = post.threadItems?.length || 0;
	const firstThreadItem = threadCount > 0 ? post.threadItems[0] : null;

	const { mutate: deletePost, isPending: isDeleting } = useMutation({
		mutationFn: async () => {
			const res = await fetch(`/api/posts/${post._id}`, {
				method: "DELETE",
			});
			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error || "Something went wrong");
			}
			return data;
		},
		onSuccess: () => {
			toast.success("Post deleted");
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		},
	});

	const { mutate: likePost, isPending: isLiking } = useMutation({
		mutationFn: async () => {
			const res = await fetch(`/api/posts/like/${post._id}`, {
				method: "POST",
			});
			const data = await res.json();
			if (!res.ok) {
				throw new Error(data.error || "Something went wrong");
			}
			return data;
		},
		onSuccess: (updatedLikes) => {
			queryClient.setQueryData(["posts"], (oldData) => {
				return oldData?.map((p) => {
					if (p._id === post._id) {
						return { ...p, likes: updatedLikes };
					}
					return p;
				});
			});
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	const { mutate: commentPost, isPending: isCommenting } = useMutation({
		mutationFn: async () => {
			const res = await fetch(`/api/posts/comment/${post._id}`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ text: comment }),
			});
			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error || "Something went wrong");
			}
			return data;
		},
		onSuccess: () => {
			toast.success("Reply sent");
			setComment("");
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	const handleDeletePost = () => {
		deletePost();
	};

	const handlePostComment = (e) => {
		e.preventDefault();
		if (isCommenting || !comment.trim()) return;
		commentPost();
	};

	const handleLikePost = () => {
		if (isLiking) return;
		likePost();
	};

	return (
		<article className='px-4 py-3 border-b border-[#2f3336] hover:bg-white/[0.03] transition-colors'>
			<div className='flex gap-3 items-stretch'>
				{/* Avatar + thread connector */}
				<div className='flex flex-col items-center shrink-0'>
					<Link to={`/profile/${postOwner.username}`}>
						<img
							src={postOwner.profileImg || "/avatar-placeholder.png"}
							alt={postOwner.fullName}
							className='w-10 h-10 rounded-full object-cover bg-[#16181c]'
						/>
					</Link>
					{firstThreadItem && (
						<div className='w-[2px] flex-1 bg-[#333639] my-1.5 min-h-[24px]' />
					)}
				</div>

				<div className='flex flex-col flex-1 min-w-0'>
					{/* Post header */}
					<div className='flex items-center justify-between gap-2'>
						<div className='flex items-center gap-1.5 min-w-0 text-[15px]'>
							<Link
								to={`/profile/${postOwner.username}`}
								className='font-bold text-[#e7e9ea] hover:underline truncate'
							>
								{postOwner.fullName}
							</Link>
							<Link
								to={`/profile/${postOwner.username}`}
								className='text-[#71767b] truncate'
							>
								@{postOwner.username}
							</Link>
							<span className='text-[#71767b]'>·</span>
							<Link to={`/post/${post._id}`} className='text-[#71767b] hover:underline shrink-0'>
								{formattedDate}
							</Link>
						</div>

						{isMyPost && (
							<div className='flex items-center gap-0.5 -mr-2'>
								<Link
									to={`/post/${post._id}`}
									title='Add to thread'
									aria-label='Add to thread'
									className='p-2 rounded-full text-[#71767b] hover:text-[#1d9bf0] hover:bg-[#1d9bf0]/10 transition-colors'
								>
									<IoAddCircleOutline className='w-4 h-4' />
								</Link>
								<button
									type='button'
									aria-label='Delete post'
									onClick={handleDeletePost}
									className='p-2 rounded-full text-[#71767b] hover:text-[#f4212e] hover:bg-[#f4212e]/10 transition-colors cursor-pointer'
								>
									{isDeleting ? <LoadingSpinner size='sm' /> : <FaTrash className='w-3.5 h-3.5' />}
								</button>
							</div>
						)}
					</div>

					{/* Post content */}
					<div
						onClick={() => navigate(`/post/${post._id}`)}
						className='flex flex-col gap-3 mt-0.5 cursor-pointer'
					>
						{post.text && (
							<p className='text-[15px] leading-5 text-[#e7e9ea] whitespace-pre-wrap break-words'>
								{post.text}
							</p>
						)}
						{post.img && (
							<img
								src={post.img}
								className='max-h-[510px] w-full object-cover rounded-2xl border border-[#2f3336]'
								alt='Post attachment'
							/>
						)}
					</div>

					{/* Action bar */}
					<div className='flex items-center justify-between mt-2.5 max-w-[440px] text-[#71767b]'>
						<button
							type='button'
							onClick={() => document.getElementById("comments_modal" + post._id).showModal()}
							className='flex items-center gap-1 group cursor-pointer'
							aria-label='Reply'
						>
							<span className='p-2 -ml-2 rounded-full group-hover:bg-[#1d9bf0]/10 group-hover:text-[#1d9bf0] transition-colors'>
								<FaRegComment className='w-4 h-4' />
							</span>
							<span className='text-[13px] group-hover:text-[#1d9bf0] transition-colors'>
								{post.comments.length}
							</span>
						</button>

						<button
							type='button'
							onClick={() => navigate(`/post/${post._id}`)}
							className='flex items-center gap-1 group cursor-pointer'
							aria-label='Repost or view thread'
						>
							<span className='p-2 rounded-full group-hover:bg-[#00ba7c]/10 group-hover:text-[#00ba7c] transition-colors'>
								<BiRepost className='w-5 h-5' />
							</span>
							<span className='text-[13px] group-hover:text-[#00ba7c] transition-colors'>0</span>
						</button>

						<button
							type='button'
							onClick={handleLikePost}
							className='flex items-center gap-1 group cursor-pointer'
							aria-label={isLiked ? "Unlike" : "Like"}
						>
							<span
								className={`p-2 rounded-full group-hover:bg-[#f91880]/10 transition-colors ${
									isLiked ? "text-[#f91880]" : "group-hover:text-[#f91880]"
								}`}
							>
								{isLiking ? (
									<LoadingSpinner size='sm' />
								) : isLiked ? (
									<FaHeart className='w-4 h-4' />
								) : (
									<FaRegHeart className='w-4 h-4' />
								)}
							</span>
							<span
								className={`text-[13px] transition-colors ${
									isLiked ? "text-[#f91880]" : "group-hover:text-[#f91880]"
								}`}
							>
								{post.likes.length}
							</span>
						</button>

						<button
							type='button'
							onClick={() => setBookmarked((prev) => !prev)}
							className='p-2 rounded-full hover:bg-[#1d9bf0]/10 hover:text-[#1d9bf0] transition-colors cursor-pointer'
							aria-label='Bookmark'
						>
							{bookmarked ? (
								<FaBookmark className='w-4 h-4 text-[#1d9bf0]' />
							) : (
								<FaRegBookmark className='w-4 h-4' />
							)}
						</button>
					</div>
				</div>
			</div>

			{/* Thread continuation preview */}
			{firstThreadItem && (
				<Link to={`/post/${post._id}`} className='flex gap-3 items-start mt-1 group/thread'>
					<img
						src={postOwner.profileImg || "/avatar-placeholder.png"}
						alt={postOwner.fullName}
						className='w-10 h-10 rounded-full object-cover shrink-0 bg-[#16181c]'
					/>
					<div className='flex flex-col flex-1 min-w-0'>
						<div className='flex items-center gap-1.5 text-[15px]'>
							<span className='font-bold text-[#e7e9ea] truncate'>{postOwner.fullName}</span>
							<span className='text-[#71767b] truncate'>@{postOwner.username}</span>
						</div>
						{firstThreadItem.text && (
							<p className='text-[15px] leading-5 text-[#e7e9ea] line-clamp-2 mt-0.5'>
								{firstThreadItem.text}
							</p>
						)}
						{firstThreadItem.img && (
							<img
								src={firstThreadItem.img}
								alt='Thread attachment'
								className='mt-2 max-h-56 w-full object-cover rounded-2xl border border-[#2f3336]'
							/>
						)}
						<span className='text-[14px] text-[#1d9bf0] group-hover/thread:underline mt-2'>
							Show this thread · {threadCount + 1} posts
						</span>
					</div>
				</Link>
			)}

			{/* X-style Reply Modal */}
			<dialog id={`comments_modal${post._id}`} className='modal'>
				<div className='modal-box bg-black border border-[#2f3336] rounded-2xl p-0 max-w-[600px] overflow-hidden'>
					<div className='flex items-center justify-between px-4 py-3 border-b border-[#2f3336]'>
						<form method='dialog'>
							<button
								aria-label='Close'
								className='p-1.5 rounded-full hover:bg-[#181818] text-[#e7e9ea] transition-colors cursor-pointer'
							>
								<IoCloseSharp className='w-5 h-5' />
							</button>
						</form>
						<span className='font-bold text-[15px] text-[#e7e9ea]'>Replies</span>
						<div className='w-8' />
					</div>

					{/* Parent post preview */}
					<div className='px-4 pt-4 pb-2 flex gap-3'>
						<div className='flex flex-col items-center'>
							<img
								src={postOwner.profileImg || "/avatar-placeholder.png"}
								alt={postOwner.fullName}
								className='w-10 h-10 rounded-full object-cover'
							/>
							<div className='w-[2px] flex-1 bg-[#333639] my-1.5 min-h-[24px]' />
						</div>
						<div className='flex-1 min-w-0 pb-3'>
							<div className='flex items-center gap-1.5 text-[15px]'>
								<span className='font-bold text-[#e7e9ea]'>{postOwner.fullName}</span>
								<span className='text-[#71767b]'>@{postOwner.username}</span>
								<span className='text-[#71767b]'>·</span>
								<span className='text-[#71767b]'>{formattedDate}</span>
							</div>
							<p className='text-[15px] text-[#e7e9ea] mt-1 break-words'>{post.text}</p>
							<p className='text-[14px] text-[#71767b] mt-2'>
								Replying to <span className='text-[#1d9bf0]'>@{postOwner.username}</span>
							</p>
						</div>
					</div>

					{/* Reply composer */}
					<form className='px-4 pb-4 flex gap-3 items-start' onSubmit={handlePostComment}>
						<img
							src={authUser.profileImg || "/avatar-placeholder.png"}
							alt={authUser.fullName}
							className='w-10 h-10 rounded-full object-cover shrink-0'
						/>
						<div className='flex-1 flex flex-col gap-3'>
							<textarea
								rows={2}
								className='w-full bg-transparent text-[17px] text-[#e7e9ea] placeholder-[#71767b] resize-none focus:outline-none pt-1.5'
								placeholder='Post your reply'
								value={comment}
								onChange={(e) => setComment(e.target.value)}
							/>
							<div className='flex justify-end'>
								<button
									disabled={isCommenting || !comment.trim()}
									className='bg-[#1d9bf0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white font-bold text-[15px] rounded-full px-4 py-1.5 transition-colors cursor-pointer'
								>
									{isCommenting ? <LoadingSpinner size='sm' /> : "Reply"}
								</button>
							</div>
						</div>
					</form>

					{/* Existing replies */}
					<div className='border-t border-[#2f3336] max-h-64 overflow-y-auto'>
						{post.comments.length === 0 ? (
							<p className='text-center text-[14px] text-[#71767b] py-6'>
								No replies yet. Start the conversation.
							</p>
						) : (
							post.comments.map((c) => (
								<div key={c._id} className='flex gap-3 px-4 py-3 border-b border-[#2f3336]/70 last:border-b-0'>
									<img
										src={c.user.profileImg || "/avatar-placeholder.png"}
										alt={c.user.fullName}
										className='w-9 h-9 rounded-full object-cover shrink-0'
									/>
									<div className='flex-1 min-w-0'>
										<div className='flex items-center gap-1.5 text-[14px]'>
											<span className='font-bold text-[#e7e9ea]'>{c.user.fullName}</span>
											<span className='text-[#71767b]'>@{c.user.username}</span>
										</div>
										<p className='text-[15px] text-[#e7e9ea] mt-0.5 break-words'>{c.text}</p>
									</div>
								</div>
							))
						)}
					</div>
				</div>
				<form method='dialog' className='modal-backdrop bg-[#5b7083]/40'>
					<button className='outline-none'>close</button>
				</form>
			</dialog>
		</article>
	);
};
export default Post;
