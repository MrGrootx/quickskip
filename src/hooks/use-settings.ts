import { useCallback, useEffect, useState } from "react";
import type { Settings } from "@/types/settings";
import { getSettings, updateSettings, watchSettings } from "@/services/storage/settings";

export function useSettings() {
	const [settings, setSettings] = useState<Settings | null>(null);

	useEffect(() => {
		let active = true;
		void getSettings().then((value) => active && setSettings(value));
		const unwatch = watchSettings((value) => setSettings(value));
		return () => {
			active = false;
			unwatch();
		};
	}, []);

	const update = useCallback((patch: Partial<Settings>) => {
		setSettings((current) => (current ? { ...current, ...patch } : current));
		void updateSettings(patch);
	}, []);

	return { settings, update };
}
