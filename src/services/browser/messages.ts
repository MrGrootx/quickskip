import type { ShortcutAction } from "@/types/settings";

export interface ActiveVideoState {
	paused: boolean;
	currentTime: number;
	duration: number | null;
	isLive: boolean;
	seekable: boolean;
	playbackRate: number;
	hasMetadata: boolean;
}

export interface FrameStatus {
	isTopFrame: boolean;
	hostname: string;
	videoCount: number;
	active: ActiveVideoState | null;
}

export type ContentMessage =
	| { type: "qs:request-status" }
	| { type: "qs:set-speed"; speed: number }
	| { type: "qs:command"; action: ShortcutAction };

export type ExtensionMessage = { type: "qs:status"; status: FrameStatus };

export function isContentMessage(value: unknown): value is ContentMessage {
	return typeof value === "object" && value !== null && typeof (value as { type?: unknown }).type === "string" && (value as { type: string }).type.startsWith("qs:");
}
