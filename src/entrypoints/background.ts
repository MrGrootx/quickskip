import { browser } from "wxt/browser";
import { SHORTCUT_ACTIONS, type ShortcutAction } from "@/types/settings";
import { getSettings, updateSettings, watchSettings } from "@/services/storage/settings";
import { getActiveTabId, sendToTab } from "@/services/browser/tabs";

const TOGGLE_COMMAND = "toggle-enabled";

function isShortcutAction(value: string): value is ShortcutAction {
	return (SHORTCUT_ACTIONS as readonly string[]).includes(value);
}

async function updateBadge(enabled: boolean): Promise<void> {
	const action = browser.action ?? browser.browserAction;
	await action.setBadgeText({ text: enabled ? "" : "OFF" });
	await action.setBadgeBackgroundColor({ color: "#6b7280" });
}

export default defineBackground(() => {
	void getSettings().then((settings) => updateBadge(settings.enabled));
	watchSettings((settings) => void updateBadge(settings.enabled));

	browser.commands.onCommand.addListener(async (command) => {
		if (command === TOGGLE_COMMAND) {
			const settings = await getSettings();
			await updateSettings({ enabled: !settings.enabled });
			return;
		}
		if (!isShortcutAction(command)) return;
		const tabId = await getActiveTabId();
		if (tabId !== null) await sendToTab(tabId, { type: "qs:command", action: command });
	});
});
