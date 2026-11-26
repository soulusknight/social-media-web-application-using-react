import { CiImageOn } from "react-icons/ci";
import { BsEmojiSmile } from "react-icons/bs";
import { useRef, useState } from "react";
import { IoAdd, IoCloseSharp } from "react-icons/io5";
import { FaGlobeAmericas } from "react-icons/fa";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

const QUICK_EMOJIS = ["😀", "😂", "🔥", "❤️", "🚀", "👏", "🎉", "🤔", "👀", "💯", "✨", "🙌"];
const MAX_CHARS = 280;
const createEmptyDraft = () => ({ id: `${Date.now()}-${Math.random()}`, text: "", img: null });

const CreatePost = () => {
	const [drafts, setDrafts] = useState([createEmptyDraft()]);
	const [activeEmojiIdx, setActiveEmojiIdx] = useState(null);
	const fileInputRefs = useRef({});

	const { data: authUser } = useQuery({ queryKey: ["authUser"] });
	const queryClient = useQueryClient();

	const {
		mutate: createPost,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: async ({ text, img, threadItems }) => {
			const res = await fetch("/api/posts/create", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ text, img, threadItems }),
			});
			const data = await res.json();
			if (!res.ok) {
				throw new Error(data.error || "Something went wrong");
			}
			return data;
		},
		onSuccess: (_data, variables) => {
			setDrafts([createEmptyDraft()]);
			setActiveEmojiIdx(null);
			toast.success(
				variables.threadItems.length > 0 ? "Your thread was posted" : "Your post was sent"
			);
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		},
	});

	const updateDraft = (index, patch) => {
		setDrafts((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
	};

	const handleImgChange = (index, e) => {
		const file = e.target.files[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			updateDraft(index, { img: reader.result });
		};
		reader.readAsDataURL(file);
	};

	const handleAddThreadPost = () => {
		if (drafts.length >= 10) {
			toast.error("Maximum 10 posts per thread");
			return;
		}
		setDrafts((prev) => [...prev, createEmptyDraft()]);
	};

	const handleRemoveDraft = (index) => {
		setDrafts((prev) => prev.filter((_, i) => i !== index));
		if (activeEmojiIdx === index) setActiveEmojiIdx(null);
	};

	const isThread = drafts.length > 1;
	const hasContent = drafts.some((d) => d.text.trim().length > 0 || Boolean(d.img));
	const allValidLength = drafts.every((d) => d.text.length <= MAX_CHARS);
	const canSubmit = hasContent && allValidLength && !isPending;

	const handleSubmit = (e) => {
		e.preventDefault();
		if (!canSubmit) return;
		const [head, ...rest] = drafts;
		const threadItems = rest
			.filter((d) => d.text.trim().length > 0 || Boolean(d.img))
			.map(({ text, img }) => ({ text, img }));

		createPost({ text: head.text, img: head.img, threadItems });
	};

	return (
		<form onSubmit={handleSubmit} className='px-4 pt-3 pb-2.5 border-b border-[#2f3336]'>
			<div className='flex flex-col'>
				{drafts.map((draft, index) => {
					const isLast = index === drafts.length - 1;
					const remaining = MAX_CHARS - draft.text.length;

					return (
						<div key={draft.id} className='flex gap-3 items-stretch'>
							{/* Avatar + vertical thread connector */}
							<div className='flex flex-col items-center shrink-0'>
								<img
									src={authUser.profileImg || "/avatar-placeholder.png"}
									alt={authUser.fullName}
									className='w-10 h-10 rounded-full object-cover mt-0.5 bg-[#16181c]'
								/>
								{!isLast && <div className='w-[2px] flex-1 bg-[#333639] my-1.5 min-h-[20px]' />}
							</div>

							<div className={`flex flex-col flex-1 min-w-0 ${!isLast ? "pb-3" : ""}`}>
								<div className='flex items-start gap-2'>
									<textarea
										id={index === 0 ? "create-post-textarea" : undefined}
										rows={index === 0 ? 2 : 2}
										className='w-full bg-transparent py-2 text-[19px] leading-6 text-[#e7e9ea] placeholder-[#71767b] resize-none border-none focus:outline-none'
										placeholder={index === 0 ? "What is happening?!" : "Add another post"}
										value={draft.text}
										onChange={(e) => updateDraft(index, { text: e.target.value })}
									/>
									{drafts.length > 1 && (
										<button
											type='button'
											aria-label='Remove thread item'
											onClick={() => handleRemoveDraft(index)}
											className='p-1.5 mt-1 rounded-full text-[#71767b] hover:text-[#e7e9ea] hover:bg-[#181818] transition-colors cursor-pointer'
										>
											<IoCloseSharp className='w-4 h-4' />
										</button>
									)}
								</div>

								{draft.img && (
									<div className='relative my-2 rounded-2xl overflow-hidden border border-[#2f3336]'>
										<button
											type='button'
											aria-label='Remove image'
											className='absolute top-2 right-2 w-8 h-8 rounded-full bg-black/75 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer'
											onClick={() => {
												updateDraft(index, { img: null });
												if (fileInputRefs.current[draft.id]) {
													fileInputRefs.current[draft.id].value = null;
												}
											}}
										>
											<IoCloseSharp className='w-5 h-5' />
										</button>
										<img
											src={draft.img}
											alt='Attachment preview'
											className='w-full max-h-[340px] object-cover'
										/>
									</div>
								)}

								{isLast && (
									<div className='flex items-center gap-1.5 text-[#1d9bf0] text-[13px] font-bold pb-2.5 border-b border-[#2f3336]/70'>
										<FaGlobeAmericas className='w-3.5 h-3.5' />
										<span>Everyone can reply</span>
									</div>
								)}

								<div className='flex items-center justify-between pt-2 relative'>
									<div className='flex items-center gap-0.5 -ml-2'>
										<button
											type='button'
											aria-label='Add image'
											onClick={() => fileInputRefs.current[draft.id]?.click()}
											className='p-2 rounded-full text-[#1d9bf0] hover:bg-[#1d9bf0]/10 transition-colors cursor-pointer'
										>
											<CiImageOn className='w-5 h-5' />
										</button>
										<button
											type='button'
											aria-label='Add emoji'
											onClick={() =>
												setActiveEmojiIdx((prev) => (prev === index ? null : index))
											}
											className='p-2 rounded-full text-[#1d9bf0] hover:bg-[#1d9bf0]/10 transition-colors cursor-pointer'
										>
											<BsEmojiSmile className='w-[18px] h-[18px]' />
										</button>
									</div>

									{activeEmojiIdx === index && (
										<div className='absolute left-0 top-11 z-30 bg-black border border-[#2f3336] rounded-2xl p-2 shadow-xl grid grid-cols-6 gap-1'>
											{QUICK_EMOJIS.map((emoji) => (
												<button
													key={emoji}
													type='button'
													onClick={() => {
														updateDraft(index, { text: draft.text + emoji });
														setActiveEmojiIdx(null);
													}}
													className='w-9 h-9 rounded-lg hover:bg-[#16181c] text-lg flex items-center justify-center transition-colors cursor-pointer'
												>
													{emoji}
												</button>
											))}
										</div>
									)}

									<input
										type='file'
										accept='image/*'
										hidden
										ref={(el) => {
											fileInputRefs.current[draft.id] = el;
										}}
										onChange={(e) => handleImgChange(index, e)}
									/>

									<div className='flex items-center gap-2.5'>
										{draft.text.length > 0 && (
											<span
												className={`text-[13px] font-medium ${
													remaining < 0
														? "text-[#f4212e]"
														: remaining <= 20
														? "text-amber-400"
														: "text-[#71767b]"
												}`}
											>
												{remaining}
											</span>
										)}

										{isLast && (
											<>
												<button
													type='button'
													onClick={handleAddThreadPost}
													title='Add another post to thread'
													aria-label='Add another post to thread'
													className='w-7 h-7 rounded-full border border-[#2f3336] hover:bg-[#1d9bf0]/10 hover:border-[#1d9bf0]/60 text-[#1d9bf0] flex items-center justify-center transition-colors cursor-pointer'
												>
													<IoAdd className='w-4 h-4' />
												</button>
												<button
													type='submit'
													disabled={!canSubmit}
													className='bg-[#1d9bf0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white font-bold text-[15px] rounded-full px-4 py-1.5 transition-colors cursor-pointer'
												>
													{isPending ? "Posting..." : isThread ? "Post all" : "Post"}
												</button>
											</>
										)}
									</div>
								</div>
							</div>
						</div>
					);
				})}
			</div>

			{isError && <div className='text-[#f4212e] text-[14px] mt-2 pl-13'>{error.message}</div>}
		</form>
	);
};
export default CreatePost;
