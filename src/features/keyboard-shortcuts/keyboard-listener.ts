import { SHORTCUT_ACTIONS, type Settings, type ShortcutAction } from "@/types/settings";
import { matchesShortcut } from "@/utils/shortcuts";
import { isEditableOrInteractiveTarget } from "./editable-target";

export function findAction(event: KeyboardEvent, settings: Settings): ShortcutAction | null {
	for (const action of SHORTCUT_ACTIONS) {
		const binding = settings.shortcuts[action];
		if (binding.enabled && matchesShortcut(event, binding.shortcut)) return action;
	}
	return null;
}

export interface KeyboardListenerOptions {
	getSettings: () => Settings;
	getVideo: () => HTMLVideoElement | null;
	onAction: (action: ShortcutAction, video: HTMLVideoElement) => void;
}

export function installKeyboardListener({ getSettings, getVideo, onAction }: KeyboardListenerOptions): () => void {
	const consumed = new Set<string>();

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.defaultPrevented) return;
		const settings = getSettings();
		if (!settings.enabled || !settings.shortcutsEnabled) return;

		const action = findAction(event, settings);
		if (!action) return;
		if (isEditableOrInteractiveTarget(event, event.code === "Space" || event.code === "Enter")) return;

		const video = getVideo();
		if (!video) return;

		event.preventDefault();
		event.stopImmediatePropagation();
		consumed.add(event.code);
		onAction(action, video);
	};

	const onKeyUp = (event: KeyboardEvent) => {
		if (!consumed.delete(event.code)) return;
		event.stopImmediatePropagation();
	};

	window.addEventListener("keydown", onKeyDown, true);
	window.addEventListener("keyup", onKeyUp, true);
	return () => {
		window.removeEventListener("keydown", onKeyDown, true);
		window.removeEventListener("keyup", onKeyUp, true);
	};
}
