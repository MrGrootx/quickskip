import { storage } from "wxt/utils/storage";
import type { Settings } from "@/types/settings";
import { DEFAULT_SETTINGS, normalizeSettings } from "./defaults";

const settingsItem = storage.defineItem<Settings>("sync:settings", {
	fallback: DEFAULT_SETTINGS,
});

export async function getSettings(): Promise<Settings> {
	return normalizeSettings(await settingsItem.getValue());
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
	const next = normalizeSettings({ ...(await getSettings()), ...patch });
	await settingsItem.setValue(next);
	return next;
}

export async function resetSettings(): Promise<Settings> {
	await settingsItem.setValue(DEFAULT_SETTINGS);
	return DEFAULT_SETTINGS;
}

export function watchSettings(callback: (settings: Settings) => void): () => void {
	return settingsItem.watch((value) => callback(normalizeSettings(value)));
}
