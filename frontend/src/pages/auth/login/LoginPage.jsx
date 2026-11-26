import { useState } from "react";
import { Link } from "react-router-dom";

import XSvg from "../../../components/svgs/X";

import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const LoginPage = () => {
	const [formData, setFormData] = useState({
		username: "",
		password: "",
	});
	const [showPassword, setShowPassword] = useState(false);
	const queryClient = useQueryClient();

	const {
		mutate: loginMutation,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: async ({ username, password }) => {
			const res = await fetch("/api/auth/login", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ username, password }),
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
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		loginMutation(formData);
	};

	const handleInputChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	return (
		<div className='min-h-screen w-full bg-black text-[#e7e9ea] flex flex-col justify-between px-6 py-8'>
			<div className='flex-1 max-w-[1180px] w-full mx-auto flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20'>
				{/* Left iconic X mark */}
				<div className='hidden lg:flex flex-1 items-center justify-center'>
					<XSvg className='w-[300px] xl:w-[340px] fill-[#e7e9ea]' />
				</div>

				{/* Right sign in form */}
				<div className='flex-1 w-full max-w-[380px] flex flex-col'>
					<XSvg className='w-10 h-10 fill-[#e7e9ea] mb-8 lg:hidden' />

					<h1 className='text-[40px] sm:text-[54px] leading-[1.1] font-extrabold tracking-tight text-[#e7e9ea] mb-8'>
						Happening now
					</h1>

					<h2 className='text-[23px] sm:text-[28px] font-extrabold text-[#e7e9ea] mb-5'>
						Sign in to X
					</h2>

					<form className='flex flex-col gap-4' onSubmit={handleSubmit}>
						<div className='rounded-[4px] border border-[#333639] bg-black px-3.5 pt-2 pb-2.5 focus-within:border-[#1d9bf0] focus-within:ring-1 focus-within:ring-[#1d9bf0] transition-colors'>
							<label className='block text-[12px] text-[#71767b] leading-4 mb-0.5'>
								Username
							</label>
							<input
								type='text'
								className='w-full bg-transparent text-[16px] text-[#e7e9ea] placeholder-[#71767b] outline-none'
								placeholder='Enter your username'
								name='username'
								autoComplete='username'
								onChange={handleInputChange}
								value={formData.username}
							/>
						</div>

						<div className='rounded-[4px] border border-[#333639] bg-black px-3.5 pt-2 pb-2.5 focus-within:border-[#1d9bf0] focus-within:ring-1 focus-within:ring-[#1d9bf0] transition-colors'>
							<label className='block text-[12px] text-[#71767b] leading-4 mb-0.5'>
								Password
							</label>
							<div className='flex items-center gap-2'>
								<input
									type={showPassword ? "text" : "password"}
									className='w-full bg-transparent text-[16px] text-[#e7e9ea] placeholder-[#71767b] outline-none'
									placeholder='Enter your password'
									name='password'
									autoComplete='current-password'
									onChange={handleInputChange}
									value={formData.password}
								/>
								<button
									type='button'
									onClick={() => setShowPassword((prev) => !prev)}
									className='text-[#71767b] hover:text-[#e7e9ea] transition-colors p-0.5'
									aria-label={showPassword ? "Hide password" : "Show password"}
								>
									{showPassword ? (
										<AiOutlineEyeInvisible className='w-5 h-5' />
									) : (
										<AiOutlineEye className='w-5 h-5' />
									)}
								</button>
							</div>
						</div>

						{isError && (
							<div className='rounded-lg bg-[#f4212e]/10 border border-[#f4212e]/40 px-3.5 py-2.5 text-[14px] text-[#f4212e]'>
								{error.message}
							</div>
						)}

						<button
							disabled={isPending}
							className='mt-1 h-11 w-full rounded-full bg-[#eff3f4] hover:bg-[#d7dbdc] text-[#0f1419] font-bold text-[15px] transition-colors disabled:opacity-60 cursor-pointer'
						>
							{isPending ? "Signing in..." : "Sign in"}
						</button>
					</form>

					<div className='flex items-center gap-3 my-5'>
						<div className='h-px flex-1 bg-[#2f3336]' />
						<span className='text-[14px] text-[#e7e9ea]'>or</span>
						<div className='h-px flex-1 bg-[#2f3336]' />
					</div>

					<div className='flex flex-col gap-3'>
						<p className='text-[15px] font-bold text-[#e7e9ea]'>{"Don't"} have an account?</p>
						<Link
							to='/signup'
							className='h-11 w-full rounded-full border border-[#536471] hover:bg-[#1d9bf0]/10 text-[#1d9bf0] font-bold text-[15px] flex items-center justify-center transition-colors'
						>
							Create account
						</Link>
					</div>
				</div>
			</div>

			<footer className='max-w-[1180px] w-full mx-auto pt-8 text-center text-[12px] text-[#71767b] flex flex-wrap justify-center gap-x-4 gap-y-1'>
				<span>About</span>
				<span>Help Center</span>
				<span>Terms of Service</span>
				<span>Privacy Policy</span>
				<span>Cookie Policy</span>
				<span>Accessibility</span>
				<span>© {new Date().getFullYear()} X Corp.</span>
			</footer>
		</div>
	);
};
export default LoginPage;
