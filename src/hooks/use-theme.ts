import { useEffect } from "react";
import type { ThemePreference } from "@/types/settings";

export function useTheme(theme: ThemePreference | undefined) {
	useEffect(() => {
		const root = document.documentElement;
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const apply = () => root.classList.toggle("dark", theme === "dark" || ((theme ?? "system") === "system" && media.matches));
		apply();
		media.addEventListener("change", apply);
		return () => media.removeEventListener("change", apply);
	}, [theme]);
}
