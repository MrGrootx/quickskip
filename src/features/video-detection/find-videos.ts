const MIN_VIDEO_WIDTH = 120;
const MIN_VIDEO_HEIGHT = 68;

const SHADOW_SCAN_CACHE_MS = 2000;
let shadowCache: { at: number; videos: HTMLVideoElement[] } | null = null;

function collectFromShadowRoots(root: Document | ShadowRoot, out: HTMLVideoElement[]): void {
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		const shadow = (node as Element).shadowRoot;
		if (!shadow) continue;
		shadow.querySelectorAll("video").forEach((video) => out.push(video));
		collectFromShadowRoots(shadow, out);
	}
}

export function findAllVideos(): HTMLVideoElement[] {
	const videos = Array.from(document.querySelectorAll("video"));
	if (videos.length > 0) return videos;

	const now = performance.now();
	if (shadowCache && now - shadowCache.at < SHADOW_SCAN_CACHE_MS) {
		return shadowCache.videos.filter((video) => video.isConnected);
	}
	const found: HTMLVideoElement[] = [];
	collectFromShadowRoots(document, found);
	shadowCache = { at: now, videos: found };
	return found;
}

export function visibleArea(video: HTMLVideoElement): number {
	const rect = video.getBoundingClientRect();
	const width = Math.max(0, Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0));
	const height = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
	return width * height;
}

export function isControllable(video: HTMLVideoElement): boolean {
	if (!video.isConnected) return false;
	if (document.pictureInPictureElement === video) return true;
	const rect = video.getBoundingClientRect();
	if (rect.width < MIN_VIDEO_WIDTH || rect.height < MIN_VIDEO_HEIGHT) return false;
	if (visibleArea(video) === 0) return false;
	const style = getComputedStyle(video);
	if (style.visibility === "hidden" || style.display === "none" || Number(style.opacity) === 0) return false;
	return video.readyState > HTMLMediaElement.HAVE_NOTHING || !!video.currentSrc || !!video.src || video.querySelector("source") !== null;
}

export function isPlaying(video: HTMLVideoElement): boolean {
	return !video.paused && !video.ended && video.readyState > HTMLMediaElement.HAVE_CURRENT_DATA;
}

export function getControllableVideos(): HTMLVideoElement[] {
	return findAllVideos().filter(isControllable);
}
