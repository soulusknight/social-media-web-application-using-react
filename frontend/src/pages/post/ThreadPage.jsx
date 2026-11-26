import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { FaArrowLeft, FaHeart, FaRegBookmark, FaBookmark, FaRegComment, FaRegHeart, FaTrash } from "react-icons/fa";
import { CiImageOn } from "react-icons/ci";
import { IoAdd, IoCloseSharp } from "react-icons/io5";

import LoadingSpinner from "../../components/common/LoadingSpinner";
import PostSkeleton from "../../components/skeletons/PostSkeleton";
import { formatPostDate } from "../../utils/date";

const ThreadPage = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });

	const [replyText, setReplyText] = useState("");
	const [threadText, setThreadText] = useState("");
	const [threadImg, setThreadImg] = useState(null);
	const [showThreadForm, setShowThreadForm] = useState(false);
	const [bookmarked, setBookmarked] = useState(false);
	const threadImgRef = useRef(null);

	const { data: post, isLoading, isError } = useQuery({
		queryKey: ["post", id],
		queryFn: async () => {
			const res = await fetch(`/api/posts/${id}`);
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Post not found");
			return data;
		},
	});

	const { mutate: likePost, isPending: isLiking } = useMutation({
		mutationFn: async () => {
			const res = await fetch(`/api/posts/like/${id}`, { method: "POST" });
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Something went wrong");
			return data;
		},
		onSuccess: (updatedLikes) => {
			queryClient.setQueryData(["post", id], (old) => (old ? { ...old, likes: updatedLikes } : old));
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		},
	});

	const { mutate: commentPost, isPending: isCommenting } = useMutation({
		mutationFn: async () => {
			const res = await fetch(`/api/posts/comment/${id}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ text: replyText }),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Something went wrong");
			return data;
		},
		onSuccess: () => {
			toast.success("Reply sent");
			setReplyText("");
			queryClient.invalidateQueries({ queryKey: ["post", id] });
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (err) => toast.error(err.message),
	});

	const { mutate: appendThread, isPending: isAppending } = useMutation({
		mutationFn: async () => {
			const res = await fetch(`/api/posts/${id}/thread`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ text: threadText, img: threadImg }),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Failed to add to thread");
			return data;
		},
		onSuccess: (updatedPost) => {
			queryClient.setQueryData(["post", id], updatedPost);
			queryClient.invalidateQueries({ queryKey: ["posts"] });
			setThreadText("");
			setThreadImg(null);
			setShowThreadForm(false);
			toast.success("Added to thread");
		},
		onError: (err) => toast.error(err.message),
	});

	const { mutate: deletePost, isPending: isDeleting } = useMutation({
		mutationFn: async () => {
			const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Failed to delete");
			return data;
		},
		onSuccess: () => {
			toast.success("Post deleted");
			queryClient.invalidateQueries({ queryKey: ["posts"] });
			navigate("/");
		},
	});

	const handleThreadImgChange = (e) => {
		const file = e.target.files[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => setThreadImg(reader.result);
		reader.readAsDataURL(file);
	};

	const isMyPost = post && authUser?._id === post.user._id;
	const isLiked = post && post.likes.includes(authUser._id);
	const allThreadPosts = post
		? [{ _id: "head", text: post.text, img: post.img, createdAt: post.createdAt }, ...(post.threadItems || [])]
		: [];

	return (
		<main className='w-full max-w-[600px] border-x border-[#2f3336] min-h-screen'>
			<div className='sticky top-0 z-20 flex items-center gap-6 px-4 py-3 bg-black/80 backdrop-blur-md border-b border-[#2f3336]'>
				<button
					type='button'
					onClick={() => navigate(-1)}
					aria-label='Back'
					className='p-2 -ml-2 rounded-full hover:bg-[#181818] text-[#e7e9ea] transition-colors cursor-pointer'
				>
					<FaArrowLeft className='w-4 h-4' />
				</button>
				<h1 className='font-bold text-[20px] text-[#e7e9ea]'>
					{allThreadPosts.length > 1 ? "Thread" : "Post"}
				</h1>
			</div>

			{isLoading && <PostSkeleton />}

			{isError && (
				<div className='text-center py-16 px-4'>
					<p className='text-[20px] font-extrabold text-[#e7e9ea]'>Post not found</p>
					<Link to='/' className='text-[#1d9bf0] text-[15px] hover:underline mt-2 inline-block'>
						Return home
					</Link>
				</div>
			)}

			{!isLoading && post && (
				<>
					{/* Chained thread posts */}
					<div className='px-4 pt-4 pb-2 border-b border-[#2f3336]'>
						{allThreadPosts.map((item, idx) => {
							const isLast = idx === allThreadPosts.length - 1;
							const showConnector = !isLast || showThreadForm;
							return (
								<div key={item._id || idx} className='flex gap-3 items-stretch'>
									<div className='flex flex-col items-center shrink-0'>
										<Link to={`/profile/${post.user.username}`}>
											<img
												src={post.user.profileImg || "/avatar-placeholder.png"}
												alt={post.user.fullName}
												className='w-10 h-10 rounded-full object-cover bg-[#16181c]'
											/>
										</Link>
										{showConnector && (
											<div className='w-[2px] flex-1 bg-[#333639] my-1.5 min-h-[24px]' />
										)}
									</div>

									<div className='flex-1 min-w-0 pb-4'>
										<div className='flex items-center justify-between gap-2'>
											<Link
												to={`/profile/${post.user.username}`}
												className='flex items-center gap-1.5 min-w-0'
											>
												<span className='font-bold text-[15px] text-[#e7e9ea] hover:underline truncate'>
													{post.user.fullName}
												</span>
												<span className='text-[15px] text-[#71767b] truncate'>
													@{post.user.username}
												</span>
												<span className='text-[#71767b]'>·</span>
												<span className='text-[14px] text-[#71767b] shrink-0'>
													{formatPostDate(item.createdAt || post.createdAt)}
												</span>
											</Link>

											{idx === 0 && isMyPost && (
												<button
													type='button'
													onClick={() => deletePost()}
													aria-label='Delete thread'
													className='p-2 -mr-2 rounded-full text-[#71767b] hover:text-[#f4212e] hover:bg-[#f4212e]/10 transition-colors cursor-pointer'
												>
													{isDeleting ? <LoadingSpinner size='sm' /> : <FaTrash className='w-3.5 h-3.5' />}
												</button>
											)}
										</div>

										{item.text && (
											<p className='text-[17px] leading-6 text-[#e7e9ea] whitespace-pre-wrap break-words mt-1.5'>
												{item.text}
											</p>
										)}

										{item.img && (
											<img
												src={item.img}
												alt='Thread media'
												className='mt-3 max-h-[520px] w-full object-cover rounded-2xl border border-[#2f3336]'
											/>
										)}
									</div>
								</div>
							);
						})}

						{/* Author: Add another post to this thread */}
						{isMyPost && !showThreadForm && (
							<button
								type='button'
								onClick={() => setShowThreadForm(true)}
								className='flex items-center gap-3 py-2 text-[#1d9bf0] hover:underline text-[15px] font-medium cursor-pointer'
							>
								<span className='w-10 h-10 rounded-full border border-[#2f3336] flex items-center justify-center'>
									<IoAdd className='w-5 h-5' />
								</span>
								<span>Add another post to this thread</span>
							</button>
						)}

						{isMyPost && showThreadForm && (
							<form
								onSubmit={(e) => {
									e.preventDefault();
									if (!threadText.trim() && !threadImg) return;
									appendThread();
								}}
								className='flex gap-3 items-start pb-3'
							>
								<img
									src={authUser.profileImg || "/avatar-placeholder.png"}
									alt={authUser.fullName}
									className='w-10 h-10 rounded-full object-cover shrink-0 bg-[#16181c]'
								/>
								<div className='flex-1 min-w-0 flex flex-col gap-2'>
									<textarea
										rows={2}
										autoFocus
										placeholder='Add another post to your thread...'
										value={threadText}
										onChange={(e) => setThreadText(e.target.value)}
										className='w-full bg-transparent text-[17px] text-[#e7e9ea] placeholder-[#71767b] resize-none focus:outline-none pt-1'
									/>
									{threadImg && (
										<div className='relative rounded-2xl overflow-hidden border border-[#2f3336]'>
											<button
												type='button'
												onClick={() => {
													setThreadImg(null);
													if (threadImgRef.current) threadImgRef.current.value = null;
												}}
												className='absolute top-2 right-2 w-7 h-7 rounded-full bg-black/75 text-white flex items-center justify-center'
											>
												<IoCloseSharp className='w-4 h-4' />
											</button>
											<img src={threadImg} alt='Thread preview' className='w-full max-h-64 object-cover' />
										</div>
									)}
									<div className='flex items-center justify-between pt-1'>
										<button
											type='button'
											onClick={() => threadImgRef.current?.click()}
											className='p-2 -ml-2 rounded-full text-[#1d9bf0] hover:bg-[#1d9bf0]/10 cursor-pointer'
										>
											<CiImageOn className='w-5 h-5' />
										</button>
										<input
											type='file'
											accept='image/*'
											hidden
											ref={threadImgRef}
											onChange={handleThreadImgChange}
										/>
										<div className='flex items-center gap-2'>
											<button
												type='button'
												onClick={() => {
													setShowThreadForm(false);
													setThreadText("");
													setThreadImg(null);
												}}
												className='px-3 py-1.5 rounded-full text-[14px] text-[#71767b] hover:text-[#e7e9ea] cursor-pointer'
											>
												Cancel
											</button>
											<button
												type='submit'
												disabled={isAppending || (!threadText.trim() && !threadImg)}
												className='bg-[#1d9bf0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white font-bold text-[14px] rounded-full px-4 py-1.5 cursor-pointer'
											>
												{isAppending ? "Adding..." : "Add to thread"}
											</button>
										</div>
									</div>
								</div>
							</form>
						)}

						{/* Engagement summary + actions */}
						<div className='flex items-center justify-around py-2.5 mt-1 border-t border-[#2f3336] text-[#71767b]'>
							<div className='flex items-center gap-1.5'>
								<FaRegComment className='w-4 h-4' />
								<span className='text-[14px]'>{post.comments.length}</span>
							</div>

							<button
								type='button'
								onClick={() => !isLiking && likePost()}
								className='flex items-center gap-1.5 group cursor-pointer'
							>
								{isLiked ? (
									<FaHeart className='w-4 h-4 text-[#f91880]' />
								) : (
									<FaRegHeart className='w-4 h-4 group-hover:text-[#f91880]' />
								)}
								<span className={`text-[14px] ${isLiked ? "text-[#f91880]" : "group-hover:text-[#f91880]"}`}>
									{post.likes.length}
								</span>
							</button>

							<button
								type='button'
								onClick={() => setBookmarked((prev) => !prev)}
								className='p-1.5 rounded-full hover:text-[#1d9bf0] cursor-pointer'
							>
								{bookmarked ? <FaBookmark className='w-4 h-4 text-[#1d9bf0]' /> : <FaRegBookmark className='w-4 h-4' />}
							</button>
						</div>
					</div>

					{/* Inline Reply Composer */}
					<form
						onSubmit={(e) => {
							e.preventDefault();
							if (!replyText.trim() || isCommenting) return;
							commentPost();
						}}
						className='flex gap-3 px-4 py-3 border-b border-[#2f3336] items-start'
					>
						<img
							src={authUser.profileImg || "/avatar-placeholder.png"}
							alt={authUser.fullName}
							className='w-10 h-10 rounded-full object-cover shrink-0 bg-[#16181c]'
						/>
						<div className='flex-1 flex flex-col gap-2'>
							<textarea
								rows={2}
								placeholder='Post your reply'
								value={replyText}
								onChange={(e) => setReplyText(e.target.value)}
								className='w-full bg-transparent text-[17px] text-[#e7e9ea] placeholder-[#71767b] resize-none focus:outline-none pt-1.5'
							/>
							<div className='flex justify-end'>
								<button
									type='submit'
									disabled={isCommenting || !replyText.trim()}
									className='bg-[#1d9bf0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white font-bold text-[15px] rounded-full px-4 py-1.5 transition-colors cursor-pointer'
								>
									{isCommenting ? "Replying..." : "Reply"}
								</button>
							</div>
						</div>
					</form>

					{/* Replies list */}
					{post.comments.length === 0 ? (
						<p className='text-center text-[14px] text-[#71767b] py-10'>
							No replies yet. Be the first to reply!
						</p>
					) : (
						post.comments.map((c) => (
							<div key={c._id} className='flex gap-3 px-4 py-3.5 border-b border-[#2f3336]'>
								<Link to={`/profile/${c.user.username}`} className='shrink-0'>
									<img
										src={c.user.profileImg || "/avatar-placeholder.png"}
										alt={c.user.fullName}
										className='w-10 h-10 rounded-full object-cover bg-[#16181c]'
									/>
								</Link>
								<div className='flex-1 min-w-0'>
									<Link to={`/profile/${c.user.username}`} className='flex items-center gap-1.5 text-[15px]'>
										<span className='font-bold text-[#e7e9ea] hover:underline'>{c.user.fullName}</span>
										<span className='text-[#71767b]'>@{c.user.username}</span>
									</Link>
									<p className='text-[15px] text-[#e7e9ea] mt-0.5 break-words'>{c.text}</p>
								</div>
							</div>
						))
					)}
				</>
			)}
		</main>
	);
};
export default ThreadPage;
