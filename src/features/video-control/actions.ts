import type { Settings, ShortcutAction } from "@/types/settings";
import { formatSpeed } from "@/features/playback-speed/speeds";
import { FeedbackOverlay, formatSkip, type FeedbackMessage } from "@/features/feedback/overlay";
import { changeSpeedBy, seekBy, setSpeed, togglePlay } from "./controller";

const SKIP_ACTIONS: Partial<Record<ShortcutAction, { direction: 1 | -1; seconds: (s: Settings) => number }>> = {
	skipForward: { direction: 1, seconds: (s) => s.forwardSeconds },
	skipBackward: { direction: -1, seconds: (s) => s.backwardSeconds },
	skipForwardLarge: { direction: 1, seconds: (s) => s.largeForwardSeconds },
	skipBackwardLarge: { direction: -1, seconds: (s) => s.largeBackwardSeconds },
};

const SEEK_FAILURE_TEXT = {
	"not-ready": "Video not loaded yet",
	"not-seekable": "Can't seek this video",
	live: "Live stream",
} as const;

export interface ActionContext {
	settings: Settings;
	feedback: FeedbackOverlay;
	onSpeedChanged?: (speed: number) => void;
}

export async function runAction(action: ShortcutAction, video: HTMLVideoElement, { settings, feedback, onSpeedChanged }: ActionContext): Promise<void> {
	let message: FeedbackMessage | null = null;

	const skip = SKIP_ACTIONS[action];
	if (skip) {
		const seconds = skip.seconds(settings);
		const outcome = seekBy(video, seconds * skip.direction);
		if (!outcome.ok) message = { icon: "warning", text: SEEK_FAILURE_TEXT[outcome.reason] };
		else if (outcome.clamped === "start" && outcome.from <= 0.05) message = { icon: "backward", text: "Start" };
		else if (outcome.clamped === "end" && outcome.to <= outcome.from) message = { icon: "forward", text: "End" };
		else {
			message = {
				icon: skip.direction > 0 ? "forward" : "backward",
				text: formatSkip(skip.direction, seconds),
				accumulate: { direction: skip.direction, seconds },
			};
		}
	} else if (action === "togglePlay") {
		const result = await togglePlay(video);
		message = result === "blocked" ? { icon: "warning", text: "Playback blocked" } : { icon: result === "playing" ? "play" : "pause", text: result === "playing" ? "Play" : "Pause" };
	} else {
		const applied =
			action === "speedUp" ? changeSpeedBy(video, settings.speedStep, 1) : action === "speedDown" ? changeSpeedBy(video, settings.speedStep, -1) : setSpeed(video, 1);
		if (applied === null) message = { icon: "warning", text: "Speed not supported" };
		else {
			message = { icon: "speed", text: formatSpeed(applied) };
			onSpeedChanged?.(applied);
		}
	}

	if (message && settings.feedbackEnabled) feedback.show(video, message);
}
