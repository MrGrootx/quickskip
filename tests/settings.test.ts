import { describe, expect, test } from "bun:test";
import { DEFAULT_SETTINGS, normalizeSettings } from "@/services/storage/defaults";
import { clampSpeed, stepSpeed } from "@/features/playback-speed/speeds";
import { formatShortcut, matchesShortcut } from "@/utils/shortcuts";

describe("normalizeSettings", () => {
	test("returns defaults for missing or corrupt data", () => {
		expect(normalizeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
		expect(normalizeSettings("garbage")).toEqual(DEFAULT_SETTINGS);
	});

	test("keeps valid values, clamps numbers and fills new keys", () => {
		const result = normalizeSettings({ forwardSeconds: 15, backwardSeconds: -3, theme: "neon", shortcuts: { togglePlay: { enabled: true } } });
		expect(result.forwardSeconds).toBe(15);
		expect(result.backwardSeconds).toBe(1);
		expect(result.theme).toBe("system");
		expect(result.shortcuts.togglePlay).toEqual({ enabled: true, shortcut: DEFAULT_SETTINGS.shortcuts.togglePlay.shortcut });
		expect(result.shortcuts.skipForward).toEqual(DEFAULT_SETTINGS.shortcuts.skipForward);
	});

	test("an explicitly cleared shortcut stays cleared", () => {
		expect(normalizeSettings({ shortcuts: { skipForward: { enabled: true, shortcut: null } } }).shortcuts.skipForward.shortcut).toBeNull();
	});
});

describe("speed helpers", () => {
	test("steps without float drift and clamps", () => {
		expect(stepSpeed(1, 0.25, 1)).toBe(1.25);
		expect(stepSpeed(0.1, 0.25, -1)).toBe(0.1);
		expect(clampSpeed(99)).toBe(16);
		expect(clampSpeed(NaN)).toBe(1);
	});
});

describe("shortcuts", () => {
	const shiftRight = DEFAULT_SETTINGS.shortcuts.skipForwardLarge.shortcut;
	test("matches modifiers exactly", () => {
		const event = { code: "ArrowRight", key: "ArrowRight", shiftKey: true, altKey: false, ctrlKey: false, metaKey: false };
		expect(matchesShortcut(event, shiftRight)).toBe(true);
		expect(matchesShortcut({ ...event, shiftKey: false }, shiftRight)).toBe(false);
		expect(matchesShortcut(event, null)).toBe(false);
	});
	test("formats for display", () => {
		expect(formatShortcut(shiftRight)).toBe("Shift + →");
		expect(formatShortcut(null)).toBe("Not set");
	});
});
