import { findAllVideos, getControllableVideos, isControllable, isPlaying, visibleArea } from "./find-videos";

let lastInteracted: WeakRef<HTMLVideoElement> | null = null;

export function markInteracted(video: HTMLVideoElement): void {
	lastInteracted = new WeakRef(video);
}

function videoAtPoint(x: number, y: number): HTMLVideoElement | null {
	for (const video of findAllVideos()) {
		const rect = video.getBoundingClientRect();
		if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return video;
	}
	return null;
}

export function trackVideoInteractions(onMediaEvent?: (video: HTMLVideoElement, type: string) => void): () => void {
	const onMedia = (event: Event) => {
		if (!(event.target instanceof HTMLVideoElement)) return;
		if (event.type === "pause" || event.type === "seeked" || (event.type === "play" && isControllable(event.target))) {
			markInteracted(event.target);
		}
		onMediaEvent?.(event.target, event.type);
	};
	const onPointerDown = (event: PointerEvent) => {
		const video = event.target instanceof HTMLVideoElement ? event.target : videoAtPoint(event.clientX, event.clientY);
		if (video) markInteracted(video);
	};

	const mediaEvents = ["play", "pause", "seeked", "loadedmetadata"];
	for (const type of mediaEvents) document.addEventListener(type, onMedia, true);
	document.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });

	return () => {
		for (const type of mediaEvents) document.removeEventListener(type, onMedia, true);
		document.removeEventListener("pointerdown", onPointerDown, true);
	};
}

function fullscreenVideo(): HTMLVideoElement | null {
	const element = document.fullscreenElement;
	if (!element) return null;
	if (element instanceof HTMLVideoElement) return element;
	const inside = Array.from(element.querySelectorAll("video"));
	return inside.sort((a, b) => visibleArea(b) - visibleArea(a))[0] ?? null;
}

export function selectActiveVideo(): HTMLVideoElement | null {
	const pip = document.pictureInPictureElement;
	if (pip instanceof HTMLVideoElement) return pip;

	const fullscreen = fullscreenVideo();
	if (fullscreen) return fullscreen;

	const recent = lastInteracted?.deref();
	if (recent && isControllable(recent)) return recent;

	const candidates = getControllableVideos();
	if (candidates.length === 0) return null;
	const byArea = (a: HTMLVideoElement, b: HTMLVideoElement) => visibleArea(b) - visibleArea(a);
	const playing = candidates.filter(isPlaying).sort(byArea);
	return playing[0] ?? candidates.sort(byArea)[0];
}
