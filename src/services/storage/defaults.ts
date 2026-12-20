import { SHORTCUT_ACTIONS, type Settings, type Shortcut, type ShortcutAction, type ShortcutBinding } from "@/types/settings";

const key = (code: string, keyValue: string, mods: Partial<Pick<Shortcut, "shiftKey" | "altKey" | "ctrlKey" | "metaKey">> = {}): Shortcut => ({
	code,
	key: keyValue,
	shiftKey: false,
	altKey: false,
	ctrlKey: false,
	metaKey: false,
	...mods,
});

export const DEFAULT_SHORTCUTS: Record<ShortcutAction, ShortcutBinding> = {
	skipBackward: { enabled: true, shortcut: key("ArrowLeft", "ArrowLeft") },
	skipForward: { enabled: true, shortcut: key("ArrowRight", "ArrowRight") },
	skipBackwardLarge: { enabled: true, shortcut: key("ArrowLeft", "ArrowLeft", { shiftKey: true }) },
	skipForwardLarge: { enabled: true, shortcut: key("ArrowRight", "ArrowRight", { shiftKey: true }) },
	togglePlay: { enabled: false, shortcut: key("Space", " ") },
	speedDown: { enabled: true, shortcut: key("Comma", "<", { shiftKey: true }) },
	speedUp: { enabled: true, shortcut: key("Period", ">", { shiftKey: true }) },
	speedReset: { enabled: false, shortcut: null },
};

export const DEFAULT_SETTINGS: Settings = {
	enabled: true,
	shortcutsEnabled: true,
	feedbackEnabled: true,
	rememberSpeed: false,
	forwardSeconds: 5,
	backwardSeconds: 5,
	largeForwardSeconds: 10,
	largeBackwardSeconds: 10,
	playbackSpeed: 1,
	speedStep: 0.25,
	theme: "system",
	shortcuts: DEFAULT_SHORTCUTS,
};

export const SKIP_PRESETS = [5, 10, 15, 30, 60] as const;
export const MIN_SKIP_SECONDS = 1;
export const MAX_SKIP_SECONDS = 600;

function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function pickNumber(value: unknown, fallback: number, min: number, max: number): number {
	return typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function pickBoolean(value: unknown, fallback: boolean): boolean {
	return typeof value === "boolean" ? value : fallback;
}

function normalizeShortcut(value: unknown): Shortcut | null {
	if (!isObject(value) || typeof value.code !== "string" || !value.code) return null;
	return {
		code: value.code,
		key: typeof value.key === "string" ? value.key : value.code,
		shiftKey: value.shiftKey === true,
		altKey: value.altKey === true,
		ctrlKey: value.ctrlKey === true,
		metaKey: value.metaKey === true,
	};
}

export function normalizeSettings(stored: unknown): Settings {
	const raw = isObject(stored) ? stored : {};
	const rawShortcuts = isObject(raw.shortcuts) ? raw.shortcuts : {};
	const d = DEFAULT_SETTINGS;

	const shortcuts = {} as Record<ShortcutAction, ShortcutBinding>;
	for (const action of SHORTCUT_ACTIONS) {
		const binding = rawShortcuts[action];
		shortcuts[action] = isObject(binding)
			? {
					enabled: pickBoolean(binding.enabled, d.shortcuts[action].enabled),
					shortcut: "shortcut" in binding ? normalizeShortcut(binding.shortcut) : d.shortcuts[action].shortcut,
				}
			: d.shortcuts[action];
	}

	return {
		enabled: pickBoolean(raw.enabled, d.enabled),
		shortcutsEnabled: pickBoolean(raw.shortcutsEnabled, d.shortcutsEnabled),
		feedbackEnabled: pickBoolean(raw.feedbackEnabled, d.feedbackEnabled),
		rememberSpeed: pickBoolean(raw.rememberSpeed, d.rememberSpeed),
		forwardSeconds: pickNumber(raw.forwardSeconds, d.forwardSeconds, MIN_SKIP_SECONDS, MAX_SKIP_SECONDS),
		backwardSeconds: pickNumber(raw.backwardSeconds, d.backwardSeconds, MIN_SKIP_SECONDS, MAX_SKIP_SECONDS),
		largeForwardSeconds: pickNumber(raw.largeForwardSeconds, d.largeForwardSeconds, MIN_SKIP_SECONDS, MAX_SKIP_SECONDS),
		largeBackwardSeconds: pickNumber(raw.largeBackwardSeconds, d.largeBackwardSeconds, MIN_SKIP_SECONDS, MAX_SKIP_SECONDS),
		playbackSpeed: pickNumber(raw.playbackSpeed, d.playbackSpeed, 0.1, 16),
		speedStep: pickNumber(raw.speedStep, d.speedStep, 0.05, 1),
		theme: raw.theme === "light" || raw.theme === "dark" || raw.theme === "system" ? raw.theme : d.theme,
		shortcuts,
	};
}
