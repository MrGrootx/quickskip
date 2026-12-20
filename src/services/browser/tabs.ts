import { browser } from "wxt/browser";
import type { ContentMessage, ExtensionMessage, FrameStatus } from "./messages";

export async function getActiveTabId(): Promise<number | null> {
	const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
	return tab?.id ?? null;
}

export async function sendToTab(tabId: number, message: ContentMessage): Promise<boolean> {
	try {
		await browser.tabs.sendMessage(tabId, message);
		return true;
	} catch {
		return false;
	}
}

export type TabStatus = { reachable: false } | { reachable: true; frames: FrameStatus[] };

export async function collectTabStatus(tabId: number, windowMs = 250): Promise<TabStatus> {
	const frames: FrameStatus[] = [];
	const listener = (message: unknown) => {
		const msg = message as ExtensionMessage;
		if (msg?.type === "qs:status") frames.push(msg.status);
	};
	browser.runtime.onMessage.addListener(listener);
	try {
		const reachable = await sendToTab(tabId, { type: "qs:request-status" });
		if (!reachable) return { reachable: false };
		await new Promise((resolve) => setTimeout(resolve, windowMs));
		return { reachable: true, frames };
	} finally {
		browser.runtime.onMessage.removeListener(listener);
	}
}
