import path from "path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";

export default defineConfig({
	srcDir: "src",
	modules: ["@wxt-dev/module-react"],
	webExt: {
		disabled: true,
	},
	vite: () => ({
		plugins: [tailwindcss()],
		resolve: {
			alias: {
				"@": path.resolve(__dirname, "./src"),
			},
		},
	}),
	manifest: ({ browser }) => ({
		name: "QuickSkip",
		description: "Skip through videos your way. Keyboard shortcuts to skip, pause and change speed on any HTML5 video.",
		permissions: ["storage"],
		action: { default_title: "QuickSkip" },
		commands: {
			"toggle-enabled": {
				suggested_key: { default: "Alt+Shift+Q" },
				description: "Turn QuickSkip on or off",
			},
			skipForward: { description: "Skip forward (works even when the page captures keys)" },
			skipBackward: { description: "Skip backward (works even when the page captures keys)" },
			togglePlay: { description: "Play / pause the active video" },
		},
		...(browser === "firefox" && {
			browser_specific_settings: {
				gecko: { id: "quickskip@quickskip", strict_min_version: "115.0" },
			},
		}),
	}),
});
