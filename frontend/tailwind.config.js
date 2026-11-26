import daisyui from "daisyui";
import daisyUIThemes from "daisyui/src/theming/themes";
/** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
	theme: {
		extend: {},
	},
	plugins: [daisyui],

	daisyui: {
		themes: [
			"light",
			{
				black: {
					...daisyUIThemes["black"],
					primary: "#1d9bf0",
					secondary: "#16181c",
					"base-100": "#000000",
					"base-200": "#16181c",
					"base-300": "#202327",
					"base-content": "#e7e9ea",
				},
			},
		],
	},
};
