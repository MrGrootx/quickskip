import type { Shortcut } from "@/types/settings";

type KeyLike = Pick<KeyboardEvent, "code" | "key" | "shiftKey" | "altKey" | "ctrlKey" | "metaKey">;

const MODIFIER_CODES = new Set([
	"ShiftLeft",
	"ShiftRight",
	"AltLeft",
	"AltRight",
	"ControlLeft",
	"ControlRight",
	"MetaLeft",
	"MetaRight",
	"OSLeft",
	"OSRight",
	"CapsLock",
	"Fn",
]);

export function isModifierOnly(event: Pick<KeyboardEvent, "code" | "key">): boolean {
	return MODIFIER_CODES.has(event.code) || ["Shift", "Alt", "Control", "Meta", "AltGraph"].includes(event.key);
}

export function shortcutFromEvent(event: KeyLike): Shortcut {
	return {
		code: event.code,
		key: event.key,
		shiftKey: event.shiftKey,
		altKey: event.altKey,
		ctrlKey: event.ctrlKey,
		metaKey: event.metaKey,
	};
}

export function matchesShortcut(event: KeyLike, shortcut: Shortcut | null): boolean {
	if (!shortcut) return false;
	return (
		event.code === shortcut.code &&
		event.shiftKey === shortcut.shiftKey &&
		event.altKey === shortcut.altKey &&
		event.ctrlKey === shortcut.ctrlKey &&
		event.metaKey === shortcut.metaKey
	);
}

export function sameShortcut(a: Shortcut | null, b: Shortcut | null): boolean {
	return !!a && !!b && matchesShortcut(a, b);
}

const CODE_LABELS: Record<string, string> = {
	ArrowLeft: "←",
	ArrowRight: "→",
	ArrowUp: "↑",
	ArrowDown: "↓",
	Space: "Space",
	Period: ".",
	Comma: ",",
	Slash: "/",
	Backslash: "\\",
	BracketLeft: "[",
	BracketRight: "]",
	Semicolon: ";",
	Quote: "'",
	Minus: "-",
	Equal: "=",
	Backquote: "`",
	Enter: "Enter",
	Escape: "Esc",
	Tab: "Tab",
};

export function keyLabel(shortcut: Shortcut): string {
	if (CODE_LABELS[shortcut.code]) return CODE_LABELS[shortcut.code];
	if (/^Key[A-Z]$/.test(shortcut.code)) return shortcut.code.slice(3);
	if (/^Digit\d$/.test(shortcut.code)) return shortcut.code.slice(5);
	if (/^Numpad/.test(shortcut.code)) return `Num ${shortcut.code.slice(6)}`;
	return shortcut.key.length === 1 ? shortcut.key.toUpperCase() : shortcut.key || shortcut.code;
}

export function shortcutParts(shortcut: Shortcut, isMac = false): string[] {
	const parts: string[] = [];
	if (shortcut.ctrlKey) parts.push(isMac ? "⌃" : "Ctrl");
	if (shortcut.altKey) parts.push(isMac ? "⌥" : "Alt");
	if (shortcut.shiftKey) parts.push(isMac ? "⇧" : "Shift");
	if (shortcut.metaKey) parts.push(isMac ? "⌘" : "Win");
	parts.push(keyLabel(shortcut));
	return parts;
}

export function formatShortcut(shortcut: Shortcut | null, isMac = false): string {
	return shortcut ? shortcutParts(shortcut, isMac).join(" + ") : "Not set";
}
