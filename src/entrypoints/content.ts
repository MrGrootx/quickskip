import { browser } from "wxt/browser";
import type { Settings, ShortcutAction } from "@/types/settings";
import { getSettings, updateSettings, watchSettings } from "@/services/storage/settings";
import { isContentMessage, type ExtensionMessage, type FrameStatus } from "@/services/browser/messages";
import { selectActiveVideo, trackVideoInteractions } from "@/features/video-detection/active-video";
import { getControllableVideos, isPlaying } from "@/features/video-detection/find-videos";
import { getVideoState, setSpeed } from "@/features/video-control/controller";
import { runAction } from "@/features/video-control/actions";
import { installKeyboardListener } from "@/features/keyboard-shortcuts/keyboard-listener";
import { FeedbackOverlay } from "@/features/feedback/overlay";

export default defineContentScript({
	matches: ["<all_urls>"],
	allFrames: true,
	matchAboutBlank: true,
	runAt: "document_idle",

	async main(ctx) {
		let settings: Settings | null = null;
		const feedback = new FeedbackOverlay();
		const isTopFrame = window === window.top;

		const applyRememberedSpeed = (video: HTMLVideoElement) => {
			if (!settings?.enabled || !settings.rememberSpeed) return;
			if (Math.abs(video.playbackRate - settings.playbackSpeed) > 0.001) setSpeed(video, settings.playbackSpeed);
		};

		const perform = (action: ShortcutAction, video: HTMLVideoElement) => {
			if (!settings) return;
			void runAction(action, video, {
				settings,
				feedback,
				onSpeedChanged: (speed) => {
					if (settings?.rememberSpeed) void updateSettings({ playbackSpeed: speed });
				},
			});
		};

		const cleanups: Array<() => void> = [];
		cleanups.push(
			trackVideoInteractions((video, type) => {
				if (type === "loadedmetadata" || type === "play") applyRememberedSpeed(video);
			}),
		);
		cleanups.push(
			installKeyboardListener({
				getSettings: () => settings ?? { enabled: false } as Settings,
				getVideo: selectActiveVideo,
				onAction: perform,
			}),
		);
		cleanups.push(watchSettings((next) => (settings = next)));
		settings = await getSettings();

		const reportStatus = () => {
			const videos = getControllableVideos();
			if (!isTopFrame && videos.length === 0) return;
			const active = selectActiveVideo();
			const status: FrameStatus = {
				isTopFrame,
				hostname: location.hostname,
				videoCount: videos.length,
				active: active ? getVideoState(active) : null,
			};
			const message: ExtensionMessage = { type: "qs:status", status };
			browser.runtime.sendMessage(message).catch(() => {
			});
		};

		const handleCommand = (action: ShortcutAction) => {
			if (!settings?.enabled) return;
			const video = selectActiveVideo();
			if (!video) return;
			const focusedHere = document.hasFocus() && !(document.activeElement instanceof HTMLIFrameElement);
			if (isPlaying(video) || focusedHere) perform(action, video);
		};

		const onMessage = (message: unknown, _sender: unknown, sendResponse: (response: unknown) => void) => {
			if (!isContentMessage(message)) return;
			switch (message.type) {
				case "qs:request-status":
					reportStatus();
					break;
				case "qs:set-speed":
					for (const video of getControllableVideos()) setSpeed(video, message.speed);
					break;
				case "qs:command":
					handleCommand(message.action);
					break;
			}
			sendResponse(true);
		};
		browser.runtime.onMessage.addListener(onMessage);
		cleanups.push(() => browser.runtime.onMessage.removeListener(onMessage));

		ctx.onInvalidated(() => {
			for (const cleanup of cleanups) cleanup();
			feedback.destroy();
		});
	},
});
