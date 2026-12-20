import { describe, expect, test } from "bun:test";
import { computeSeek } from "@/features/video-control/seek";

const base = { currentTime: 30, duration: 120, seekable: [{ start: 0, end: 120 }], hasMetadata: true };

describe("computeSeek", () => {
	test("seeks forward and backward inside the range", () => {
		expect(computeSeek({ ...base, delta: 15 })).toEqual({ ok: true, from: 30, to: 45, clamped: null });
		expect(computeSeek({ ...base, delta: -5 })).toEqual({ ok: true, from: 30, to: 25, clamped: null });
	});

	test("clamps to the start", () => {
		expect(computeSeek({ ...base, currentTime: 3, delta: -10 })).toMatchObject({ ok: true, to: 0, clamped: "start" });
	});

	test("clamps just before the end and never moves backwards", () => {
		expect(computeSeek({ ...base, currentTime: 115, delta: 10 })).toMatchObject({ ok: true, to: 119.9, clamped: "end" });
		expect(computeSeek({ ...base, currentTime: 120, delta: 10 })).toMatchObject({ ok: true, to: 120, clamped: "end" });
	});

	test("refuses before metadata is loaded", () => {
		expect(computeSeek({ ...base, hasMetadata: false, delta: 5 })).toEqual({ ok: false, reason: "not-ready" });
	});

	test("live stream without DVR window is not seekable", () => {
		expect(computeSeek({ ...base, duration: Infinity, seekable: [], delta: 5 })).toEqual({ ok: false, reason: "live" });
		expect(computeSeek({ ...base, duration: Infinity, seekable: [{ start: 100, end: 101 }], delta: 5 })).toEqual({ ok: false, reason: "live" });
	});

	test("live stream with DVR window stays behind the live edge", () => {
		const live = { currentTime: 290, duration: Infinity, seekable: [{ start: 0, end: 300 }], hasMetadata: true };
		expect(computeSeek({ ...live, delta: 30 })).toMatchObject({ ok: true, to: 298, clamped: "end" });
		expect(computeSeek({ ...live, delta: -30 })).toMatchObject({ ok: true, to: 260, clamped: null });
	});

	test("NaN duration with no ranges is not seekable", () => {
		expect(computeSeek({ ...base, duration: NaN, seekable: [], delta: 5 })).toEqual({ ok: false, reason: "not-seekable" });
	});

	test("snaps across gaps between seekable ranges", () => {
		const gappy = { ...base, seekable: [{ start: 0, end: 40 }, { start: 60, end: 120 }] };
		expect(computeSeek({ ...gappy, currentTime: 38, delta: 10 })).toMatchObject({ ok: true, to: 60 });
		expect(computeSeek({ ...gappy, currentTime: 62, delta: -10 })).toMatchObject({ ok: true, to: 40 });
	});
});
