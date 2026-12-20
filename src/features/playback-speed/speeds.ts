export const SPEED_PRESETS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;

export const MIN_SPEED = 0.1;
export const MAX_SPEED = 16;

export function clampSpeed(speed: number): number {
	if (!Number.isFinite(speed)) return 1;
	return Math.round(Math.min(MAX_SPEED, Math.max(MIN_SPEED, speed)) * 100) / 100;
}

export function stepSpeed(current: number, step: number, direction: 1 | -1): number {
	return clampSpeed(current + step * direction);
}

export function formatSpeed(speed: number): string {
	return `${Number(speed.toFixed(2))}×`;
}
