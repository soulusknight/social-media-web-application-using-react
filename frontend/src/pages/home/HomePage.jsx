import { useState } from "react";

import Posts from "../../components/common/Posts";
import CreatePost from "./CreatePost";

const HomePage = () => {
	const [feedType, setFeedType] = useState("forYou");

	const tabs = [
		{ id: "forYou", label: "For you" },
		{ id: "following", label: "Following" },
	];

	return (
		<main className='w-full max-w-[600px] border-x border-[#2f3336] min-h-screen'>
			{/* Sticky frosted X feed tabs */}
			<div className='sticky top-0 z-20 flex w-full bg-black/75 backdrop-blur-md border-b border-[#2f3336]'>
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

			<CreatePost />
			<Posts feedType={feedType} />
		</main>
	);
};
export default HomePage;
