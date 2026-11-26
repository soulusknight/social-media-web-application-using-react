import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import connectMongoDB from "./db/connectMongoDB.js";
import User from "./models/user.model.js";
import Post from "./models/post.model.js";
import Notification from "./models/notification.model.js";

dotenv.config();

const SAMPLE_USERS = [
	{
		username: "johndoe",
		fullName: "John Doe",
		email: "johndoe@example.com",
		profileImg: "/avatars/boy1.png",
		coverImg: "/cover.png",
		bio: "Full-stack developer building real-time web apps. React, Node.js & MongoDB.",
		link: "https://github.com",
	},
	{
		username: "janedoe",
		fullName: "Jane Doe",
		email: "janedoe@example.com",
		profileImg: "/avatars/girl1.png",
		coverImg: "/cover.png",
		bio: "Product designer & UI tinkerer. Lights-out dark mode enthusiast.",
		link: "https://react.dev",
	},
	{
		username: "alexdev",
		fullName: "Alex Rivera",
		email: "alexdev@example.com",
		profileImg: "/avatars/boy2.png",
		coverImg: "/cover.png",
		bio: "Systems & Go developer. Coffee first, code second.",
		link: "https://go.dev",
	},
	{
		username: "sarahcodes",
		fullName: "Sarah Chen",
		email: "sarahcodes@example.com",
		profileImg: "/avatars/girl2.png",
		coverImg: "/cover.png",
		bio: "Open source contributor & frontend engineer.",
		link: "https://tailwindcss.com",
	},
	{
		username: "mikedesign",
		fullName: "Mike Ross",
		email: "mikedesign@example.com",
		profileImg: "/avatars/boy3.png",
		coverImg: "/cover.png",
		bio: "Interface & interaction designer.",
		link: "",
	},
	{
		username: "emilyai",
		fullName: "Emily Park",
		email: "emilyai@example.com",
		profileImg: "/avatars/girl3.png",
		coverImg: "/cover.png",
		bio: "Exploring developer tools and AI workflows.",
		link: "",
	},
];

const seedDatabase = async () => {
	await connectMongoDB();

	const salt = await bcrypt.genSalt(10);
	const hashedPassword = await bcrypt.hash("password123", salt);

	const userMap = {};
	for (const userData of SAMPLE_USERS) {
		let user = await User.findOne({ username: userData.username });
		if (!user) {
			user = await User.create({
				...userData,
				password: hashedPassword,
			});
		}
		userMap[userData.username] = user;
	}

	// Connect sample users with follow relationships
	const followPairs = [
		["johndoe", "janedoe"],
		["janedoe", "johndoe"],
		["alexdev", "johndoe"],
		["sarahcodes", "janedoe"],
		["emilyai", "sarahcodes"],
	];

	for (const [followerUsername, targetUsername] of followPairs) {
		const follower = userMap[followerUsername];
		const target = userMap[targetUsername];
		await User.findByIdAndUpdate(follower._id, { $addToSet: { following: target._id } });
		await User.findByIdAndUpdate(target._id, { $addToSet: { followers: follower._id } });
	}

	const samplePosts = [
		{
			author: "johndoe",
			text: "Shipping the new dark-mode UI today. Clean #000000 canvas + crisp hairline borders make all the difference.",
			img: "/posts/post1.png",
			likers: ["janedoe", "alexdev", "sarahcodes", "emilyai"],
			comments: [
				{ author: "janedoe", text: "The typography and spacing look super sharp!" },
				{ author: "sarahcodes", text: "Loving the lights-out theme." },
			],
		},
		{
			author: "janedoe",
			text: "Astronaut in a room of drawers — still one of my favorite sci-fi concepts.",
			img: "/posts/post2.png",
			likers: ["johndoe", "mikedesign", "emilyai"],
			comments: [{ author: "mikedesign", text: "Moody lighting on this one is unreal." }],
		},
		{
			author: "alexdev",
			text: "Diving deep into Go concurrency patterns this week. Channels + select statements feel so clean once they click.",
			img: "/posts/post3.png",
			likers: ["johndoe", "sarahcodes"],
			comments: [{ author: "johndoe", text: "Wait until you try errgroup for worker pools!" }],
		},
		{
			author: "sarahcodes",
			text: "Pro tip: React Query optimistic cache updates make likes and follows feel instant without waiting for full refetches.",
			likers: ["johndoe", "janedoe", "alexdev"],
			comments: [],
		},
		{
			author: "emilyai",
			text: "Morning checklist: coffee, terminal open, zero console warnings, ship something small.",
			likers: ["janedoe", "mikedesign"],
			comments: [{ author: "alexdev", text: "Zero warnings is the dream." }],
		},
		{
			author: "johndoe",
			hoursAgo: 1,
			text: "Quick thread on why clean API boundaries save hours during frontend redesigns 🧵👇",
			likers: ["janedoe", "alexdev", "sarahcodes"],
			comments: [{ author: "sarahcodes", text: "100% agree on keeping query keys predictable." }],
			threadItems: [
				{ text: "1/ Keep your REST endpoints focused on resources, not specific UI screens. That way you can restyle everything without touching backend controllers." },
				{ text: "2/ Use React Query cache updates for likes and follows so the UI responds instantly instead of flashing loaders." },
			],
		},
		{
			author: "janedoe",
			hoursAgo: 2,
			text: "Hot take: subtle 1px #2f3336 borders look 10x cleaner than heavy drop shadows on dark-mode timelines.",
			likers: ["mikedesign", "johndoe", "emilyai"],
			comments: [{ author: "mikedesign", text: "Always hairline borders > blurry gray shadows on #000." }],
		},
		{
			author: "alexdev",
			hoursAgo: 3,
			text: "Just benchmarked our MongoDB aggregation pipeline for user suggestions — cutting out extra round trips dropped response time below 25ms.",
			likers: ["johndoe", "sarahcodes"],
			comments: [],
		},
		{
			author: "sarahcodes",
			hoursAgo: 4,
			text: "Tailwind CSS tip: group-hover + circular icon halos (`p-2 rounded-full group-hover:bg-sky-500/10`) instantly make feed actions feel crisp.",
			likers: ["janedoe", "mikedesign", "johndoe", "emilyai"],
			comments: [{ author: "janedoe", text: "Such a small detail, huge difference in feel." }],
		},
		{
			author: "mikedesign",
			hoursAgo: 5,
			text: "Designing an onboarding flow in pure black & high-contrast white pills today. Zero clutter, maximum focus.",
			img: "/posts/post1.png",
			likers: ["janedoe", "emilyai"],
			comments: [],
		},
		{
			author: "emilyai",
			hoursAgo: 6,
			text: "3 habits that made me twice as fast at debugging full-stack apps:",
			likers: ["johndoe", "alexdev", "sarahcodes", "mikedesign"],
			comments: [{ author: "alexdev", text: "#2 is underrated." }],
			threadItems: [
				{ text: "1/ Reproduce the exact network payload before touching any UI code." },
				{ text: "2/ Check environment variables and database connection logs first—half of 'weird' bugs are config mismatches." },
				{ text: "3/ Keep a repeatable seed script so you can test realistic edge cases in seconds." },
			],
		},
		{
			author: "johndoe",
			hoursAgo: 8,
			text: "Nothing beats watching live HMR update a React page in under 50ms while testing API endpoints side by side.",
			likers: ["sarahcodes", "alexdev"],
			comments: [],
		},
		{
			author: "janedoe",
			hoursAgo: 10,
			text: "Late night sketch session — experimenting with high-contrast monochrome palettes and a single electric blue accent.",
			img: "/posts/post2.png",
			likers: ["mikedesign", "johndoe", "sarahcodes"],
			comments: [{ author: "emilyai", text: "The contrast ratio on this is super readable." }],
		},
		{
			author: "alexdev",
			hoursAgo: 12,
			text: "Reminder: always escape user input before building a RegExp in search endpoints. Small habit, prevents weird crashes.",
			likers: ["johndoe", "emilyai"],
			comments: [{ author: "johndoe", text: "Learned that one the hard way once 😅" }],
		},
		{
			author: "sarahcodes",
			hoursAgo: 14,
			text: "Weekend project goals: finish keyboard shortcuts, polish mobile bottom navigation, and go for a long run.",
			likers: ["janedoe", "emilyai", "mikedesign"],
			comments: [],
		},
		{
			author: "mikedesign",
			hoursAgo: 16,
			text: "Typography check: 15px body text with 20px line-height is the sweet spot for fast timeline scanning.",
			likers: ["janedoe", "sarahcodes"],
			comments: [{ author: "janedoe", text: "Agreed! Anything smaller feels cramped." }],
		},
		{
			author: "emilyai",
			hoursAgo: 18,
			text: "Testing image uploads to Cloudinary vs local assets. Instant CDN URLs + auto optimization makes feeds load noticeably faster.",
			likers: ["johndoe", "alexdev"],
			comments: [],
		},
		{
			author: "johndoe",
			hoursAgo: 20,
			text: "If you're learning Go or Node this month, build a tiny CLI tool you'll actually use every day. Best way to make concepts stick.",
			img: "/posts/post3.png",
			likers: ["alexdev", "sarahcodes", "emilyai"],
			comments: [{ author: "alexdev", text: "100%! Building real utilities beats tutorial hopping." }],
		},
		{
			author: "janedoe",
			hoursAgo: 22,
			text: "Sticky frosted headers (`backdrop-blur-md bg-black/75`) over scrolling timelines never get old.",
			likers: ["mikedesign", "sarahcodes", "johndoe"],
			comments: [],
		},
		{
			author: "alexdev",
			hoursAgo: 25,
			text: "How I structure a simple MERN project without over-engineering it 🧵",
			likers: ["johndoe", "sarahcodes", "emilyai"],
			comments: [],
			threadItems: [
				{ text: "Keep controllers thin, models explicit, and auth middleware centralized." },
				{ text: "On the frontend, group pages by feature and put shared primitives like UserSearchBar and Post in common/." },
			],
		},
		{
			author: "sarahcodes",
			hoursAgo: 28,
			text: "Anyone else obsessively clean up ESLint warnings until `max-warnings 0` passes completely green?",
			likers: ["johndoe", "alexdev", "mikedesign", "emilyai"],
			comments: [{ author: "mikedesign", text: "Every single commit!" }],
		},
		{
			author: "mikedesign",
			hoursAgo: 31,
			text: "Good UI isn't about adding more boxes—it's about removing the lines and colors you don't need.",
			likers: ["janedoe", "johndoe", "sarahcodes"],
			comments: [],
		},
		{
			author: "emilyai",
			hoursAgo: 35,
			text: "Just discovered how much cleaner profile pages look when the cover banner flows straight into an overlapping circular avatar.",
			likers: ["janedoe", "mikedesign"],
			comments: [{ author: "janedoe", text: "Classic layout for a reason!" }],
		},
		{
			author: "johndoe",
			hoursAgo: 40,
			text: "Coffee refill #2 of the day. What's everyone building tonight?",
			likers: ["alexdev", "sarahcodes", "janedoe", "emilyai"],
			comments: [
				{ author: "sarahcodes", text: "Refactoring a search dropdown!" },
				{ author: "alexdev", text: "Writing database seeders and API tests." },
			],
		},
		{
			author: "janedoe",
			hoursAgo: 46,
			text: "Small UX win: adding a show/hide password toggle and inline error banner right inside auth forms.",
			likers: ["johndoe", "emilyai", "sarahcodes"],
			comments: [],
		},
	];

	let createdPosts = 0;
	for (const item of samplePosts) {
		const author = userMap[item.author];
		const existing = await Post.findOne({ user: author._id, text: item.text });
		if (existing) continue;

		const likeIds = item.likers.map((u) => userMap[u]._id);
		const comments = item.comments.map((c) => ({
			user: userMap[c.author]._id,
			text: c.text,
		}));
		const createdAt = item.hoursAgo
			? new Date(Date.now() - item.hoursAgo * 60 * 60 * 1000)
			: new Date();

		const post = await Post.create({
			user: author._id,
			text: item.text,
			img: item.img || undefined,
			threadItems: item.threadItems || [],
			likes: likeIds,
			comments,
			createdAt,
			updatedAt: createdAt,
		});

		for (const likerId of likeIds) {
			await User.findByIdAndUpdate(likerId, { $addToSet: { likedPosts: post._id } });
		}
		createdPosts++;
	}

	// Give any existing non-sample users a sample follow notification from johndoe
	const sampleUserIds = Object.values(userMap).map((u) => u._id);
	const existingUsers = await User.find({ _id: { $nin: sampleUserIds } });
	for (const realUser of existingUsers) {
		const alreadyFollowing = realUser.followers.some(
			(id) => id.toString() === userMap.johndoe._id.toString()
		);
		if (!alreadyFollowing) {
			await User.findByIdAndUpdate(userMap.johndoe._id, {
				$addToSet: { following: realUser._id },
			});
			await User.findByIdAndUpdate(realUser._id, {
				$addToSet: { followers: userMap.johndoe._id },
			});
			await Notification.create({
				from: userMap.johndoe._id,
				to: realUser._id,
				type: "follow",
			});
		}
	}

	console.log(
		`Seed complete: ${SAMPLE_USERS.length} sample users ready, ${createdPosts} new posts inserted.`
	);
};

seedDatabase()
	.catch((err) => {
		console.error("Seed failed:", err);
		process.exitCode = 1;
	})
	.finally(async () => {
		await mongoose.connection.close();
	});
