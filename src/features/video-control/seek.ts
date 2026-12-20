export interface TimeRange {
	start: number;
	end: number;
}

export type SeekOutcome =
	| { ok: true; from: number; to: number; clamped: "start" | "end" | null }
	| { ok: false; reason: "not-ready" | "not-seekable" | "live" };

const END_MARGIN = 0.1;
const LIVE_EDGE_MARGIN = 2;

export interface SeekInput {
	currentTime: number;
	duration: number;
	seekable: TimeRange[];
	hasMetadata: boolean;
	delta: number;
}

export function isLiveDuration(duration: number): boolean {
	return duration === Number.POSITIVE_INFINITY;
}

export function computeSeek({ currentTime, duration, seekable, hasMetadata, delta }: SeekInput): SeekOutcome {
	if (!hasMetadata || !Number.isFinite(currentTime)) return { ok: false, reason: "not-ready" };

	const ranges = seekable.filter((range) => Number.isFinite(range.start) && Number.isFinite(range.end) && range.end > range.start);
	const live = isLiveDuration(duration);

	if (ranges.length === 0) {
		if (!live && Number.isFinite(duration) && duration > 0) ranges.push({ start: 0, end: duration });
		else return { ok: false, reason: live ? "live" : "not-seekable" };
	}

	const first = ranges[0].start;
	let last = ranges[ranges.length - 1].end;
	if (live) {
		if (last - first < LIVE_EDGE_MARGIN * 2) return { ok: false, reason: "live" };
		last -= LIVE_EDGE_MARGIN;
	} else if (Number.isFinite(duration) && duration > 0) {
		last = Math.min(last, duration);
	}

	const atEndLimit = Math.max(first, last - (live ? 0 : END_MARGIN));
	let target = currentTime + delta;
	let clamped: "start" | "end" | null = null;
	if (target <= first) {
		target = first;
		clamped = "start";
	} else if (target >= atEndLimit) {
		target = Math.max(atEndLimit, Math.min(currentTime, last));
		clamped = "end";
	} else {
		const inside = ranges.some((range) => target >= range.start && target <= range.end);
		if (!inside) {
			const next = delta >= 0 ? ranges.find((range) => range.start > target) : [...ranges].reverse().find((range) => range.end < target);
			if (next) target = delta >= 0 ? next.start : next.end;
		}
	}

	return { ok: true, from: currentTime, to: target, clamped };
}
