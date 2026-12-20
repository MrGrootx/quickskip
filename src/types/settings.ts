export interface Shortcut {
	code: string;
	key: string;
	shiftKey: boolean;
	altKey: boolean;
	ctrlKey: boolean;
	metaKey: boolean;
}

export const SHORTCUT_ACTIONS = [
	"skipBackward",
	"skipForward",
	"skipBackwardLarge",
	"skipForwardLarge",
	"togglePlay",
	"speedDown",
	"speedUp",
	"speedReset",
] as const;

export type ShortcutAction = (typeof SHORTCUT_ACTIONS)[number];

export interface ShortcutBinding {
	enabled: boolean;
	shortcut: Shortcut | null;
}

export type ThemePreference = "system" | "light" | "dark";

export interface Settings {
	enabled: boolean;
	shortcutsEnabled: boolean;
	feedbackEnabled: boolean;
	rememberSpeed: boolean;
	forwardSeconds: number;
	backwardSeconds: number;
	largeForwardSeconds: number;
	largeBackwardSeconds: number;
	playbackSpeed: number;
	speedStep: number;
	theme: ThemePreference;
	shortcuts: Record<ShortcutAction, ShortcutBinding>;
}

export const ACTION_LABELS: Record<ShortcutAction, string> = {
	skipBackward: "Skip backward",
	skipForward: "Skip forward",
	skipBackwardLarge: "Big skip backward",
	skipForwardLarge: "Big skip forward",
	togglePlay: "Play / pause",
	speedDown: "Slower",
	speedUp: "Faster",
	speedReset: "Reset speed",
};
