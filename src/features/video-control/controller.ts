import type { ActiveVideoState } from "@/services/browser/messages";
import { clampSpeed, stepSpeed } from "@/features/playback-speed/speeds";
import { computeSeek, isLiveDuration, type SeekOutcome, type TimeRange } from "./seek";

function seekableRanges(video: HTMLVideoElement): TimeRange[] {
	const ranges: TimeRange[] = [];
	try {
		for (let i = 0; i < video.seekable.length; i++) ranges.push({ start: video.seekable.start(i), end: video.seekable.end(i) });
	} catch {
	}
	return ranges;
}

export function seekBy(video: HTMLVideoElement, delta: number): SeekOutcome {
	const outcome = computeSeek({
		currentTime: video.currentTime,
		duration: video.duration,
		seekable: seekableRanges(video),
		hasMetadata: video.readyState >= HTMLMediaElement.HAVE_METADATA,
		delta,
	});
	if (outcome.ok) {
		try {
			video.currentTime = outcome.to;
		} catch {
			return { ok: false, reason: "not-seekable" };
		}
	}
	return outcome;
}

export async function togglePlay(video: HTMLVideoElement): Promise<"playing" | "paused" | "blocked"> {
	if (video.paused || video.ended) {
		try {
			await video.play();
			return "playing";
		} catch {
			return "blocked";
		}
	}
	video.pause();
	return "paused";
}

export function setSpeed(video: HTMLVideoElement, speed: number): number | null {
	const next = clampSpeed(speed);
	try {
		video.playbackRate = next;
		return video.playbackRate;
	} catch {
		return null;
	}
}

export function changeSpeedBy(video: HTMLVideoElement, step: number, direction: 1 | -1): number | null {
	return setSpeed(video, stepSpeed(video.playbackRate, step, direction));
}

export function getVideoState(video: HTMLVideoElement): ActiveVideoState {
	const live = isLiveDuration(video.duration);
	const ranges = seekableRanges(video);
	return {
		paused: video.paused,
		currentTime: video.currentTime,
		duration: Number.isFinite(video.duration) ? video.duration : null,
		isLive: live,
		seekable: ranges.some((range) => range.end - range.start > 1) || (!live && Number.isFinite(video.duration) && video.duration > 0),
		playbackRate: video.playbackRate,
		hasMetadata: video.readyState >= HTMLMediaElement.HAVE_METADATA,
	};
}
