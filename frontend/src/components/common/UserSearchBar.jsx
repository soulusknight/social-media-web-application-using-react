import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { IoCloseCircle, IoSearchOutline } from "react-icons/io5";

import LoadingSpinner from "./LoadingSpinner";

const UserSearchBar = ({
	placeholder = "Search users",
	variant = "dropdown",
	autoFocus = false,
}) => {
	const [query, setQuery] = useState("");
	const [debouncedQuery, setDebouncedQuery] = useState("");
	const [isOpen, setIsOpen] = useState(false);
	const containerRef = useRef(null);
	const navigate = useNavigate();

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedQuery(query.trim());
		}, 220);
		return () => clearTimeout(timer);
	}, [query]);

	useEffect(() => {
		const handleClickOutside = (e) => {
			if (containerRef.current && !containerRef.current.contains(e.target)) {
				setIsOpen(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const { data: results = [], isFetching } = useQuery({
		queryKey: ["userSearch", debouncedQuery],
		enabled: debouncedQuery.length > 0,
		queryFn: async () => {
			const res = await fetch(`/api/users/search?q=${encodeURIComponent(debouncedQuery)}`);
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Search failed");
			return data;
		},
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		if (results.length > 0) {
			setIsOpen(false);
			navigate(`/profile/${results[0].username}`);
			return;
		}
		const cleaned = query.trim().replace(/^@/, "");
		if (cleaned) {
			setIsOpen(false);
			navigate(`/profile/${cleaned}`);
		}
	};

	const showResults =
		variant === "inline"
			? debouncedQuery.length > 0
			: isOpen && debouncedQuery.length > 0;

	const resultsList = (
		<div
			className={
				variant === "dropdown"
					? "absolute left-0 right-0 top-full mt-1.5 z-40 rounded-2xl bg-black border border-[#2f3336] shadow-[0_0_15px_rgba(255,255,255,0.12)] max-h-80 overflow-y-auto"
					: "mt-3 rounded-2xl bg-[#16181c]/70 border border-[#2f3336] overflow-hidden"
			}
		>
			{isFetching && (
				<div className='flex items-center justify-center py-6'>
					<LoadingSpinner size='md' />
				</div>
			)}

			{!isFetching && results.length === 0 && (
				<div className='px-4 py-5 text-center text-[14px] text-[#71767b]'>
					No users found for &ldquo;{debouncedQuery}&rdquo;
				</div>
			)}

			{!isFetching &&
				results.map((user) => (
					<Link
						key={user._id}
						to={`/profile/${user.username}`}
						onClick={() => {
							setIsOpen(false);
							if (variant === "dropdown") setQuery("");
						}}
						className='flex items-center gap-3 px-4 py-3 hover:bg-white/[0.04] transition-colors border-b border-[#2f3336]/50 last:border-b-0'
					>
						<img
							src={user.profileImg || "/avatar-placeholder.png"}
							alt={user.fullName}
							className='w-10 h-10 rounded-full object-cover shrink-0 bg-[#202327]'
						/>
						<div className='flex flex-col min-w-0 flex-1'>
							<span className='font-bold text-[15px] text-[#e7e9ea] truncate leading-5'>
								{user.fullName}
							</span>
							<span className='text-[14px] text-[#71767b] truncate leading-5'>
								@{user.username}
							</span>
							{user.bio && variant === "inline" && (
								<span className='text-[13px] text-[#e7e9ea]/80 truncate mt-0.5'>
									{user.bio}
								</span>
							)}
						</div>
					</Link>
				))}
		</div>
	);

	return (
		<div ref={containerRef} className='relative w-full'>
			<form onSubmit={handleSubmit}>
				<label className='flex items-center gap-3 rounded-full bg-[#202327] border border-transparent focus-within:bg-black focus-within:border-[#1d9bf0] px-4 py-2.5 transition-colors'>
					<IoSearchOutline className='w-5 h-5 text-[#71767b] shrink-0' />
					<input
						type='text'
						autoFocus={autoFocus}
						value={query}
						onFocus={() => setIsOpen(true)}
						onChange={(e) => {
							setQuery(e.target.value);
							setIsOpen(true);
						}}
						placeholder={placeholder}
						className='w-full bg-transparent text-[15px] text-[#e7e9ea] placeholder-[#71767b] outline-none'
					/>
					{query && (
						<button
							type='button'
							aria-label='Clear search'
							onClick={() => {
								setQuery("");
								setDebouncedQuery("");
							}}
							className='text-[#1d9bf0] hover:text-[#1a8cd8] transition-colors cursor-pointer'
						>
							<IoCloseCircle className='w-5 h-5' />
						</button>
					)}
				</label>
			</form>

			{showResults && resultsList}
		</div>
	);
};
export default UserSearchBar;
