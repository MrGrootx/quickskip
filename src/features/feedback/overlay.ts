import { ChevronsLeft, ChevronsRight, CircleAlert, Gauge, Pause, Play, createElement, type IconNode } from "lucide";

export type FeedbackIcon = "forward" | "backward" | "play" | "pause" | "speed" | "warning";

export interface FeedbackMessage {
	icon: FeedbackIcon;
	text: string;
	accumulate?: { direction: 1 | -1; seconds: number };
}

const VISIBLE_MS = 750;

const ICONS: Record<FeedbackIcon, IconNode> = {
	forward: ChevronsRight,
	backward: ChevronsLeft,
	play: Play,
	pause: Pause,
	speed: Gauge,
	warning: CircleAlert,
};

const STYLE = `
:host { all: initial; }
.pill {
	position: fixed;
	display: flex; align-items: center; gap: 6px;
	padding: 7px 13px 7px 10px;
	border-radius: 999px;
	background: rgba(10, 10, 10, 0.8);
	color: #fff;
	font: 600 15px/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
	font-variant-numeric: tabular-nums;
	letter-spacing: 0.01em;
	box-shadow: 0 4px 18px rgba(0,0,0,.28);
	backdrop-filter: blur(6px);
	pointer-events: none;
	user-select: none;
	transform: translate(-50%, 0) scale(.92);
	opacity: 0;
	transition: opacity 140ms ease, transform 160ms cubic-bezier(.2,.9,.3,1.3);
	white-space: nowrap;
}
.pill.show { opacity: 1; transform: translate(-50%, 0) scale(1); }
.pill.bump { transform: translate(-50%, 0) scale(1.06); }
svg { width: 18px; height: 18px; stroke-width: 2.4; }
.pill[data-icon="play"] svg, .pill[data-icon="pause"] svg { fill: currentColor; }
@media (prefers-reduced-motion: reduce) { .pill, .pill.show, .pill.bump { transition: opacity 100ms; transform: translate(-50%, 0); } }
`;

const supportsPopover = typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;

export class FeedbackOverlay {
	private host: HTMLElement | null = null;
	private pill: HTMLDivElement | null = null;
	private hideTimer: number | undefined;
	private accumulated: { direction: 1 | -1; seconds: number } | null = null;

	private ensure(): { host: HTMLElement; pill: HTMLDivElement } {
		if (this.host && this.pill) return { host: this.host, pill: this.pill };
		const host = document.createElement("quickskip-feedback");
		host.style.cssText =
			"all: initial !important; position: fixed !important; inset: 0 !important; width: 0 !important; height: 0 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; background: transparent !important; overflow: visible !important; pointer-events: none !important; z-index: 2147483647 !important;";
		if (supportsPopover) host.setAttribute("popover", "manual");
		const shadow = host.attachShadow({ mode: "closed" });
		const style = document.createElement("style");
		style.textContent = STYLE;
		const pill = document.createElement("div");
		pill.className = "pill";
		pill.setAttribute("role", "status");
		pill.setAttribute("aria-live", "polite");
		shadow.append(style, pill);
		this.host = host;
		this.pill = pill;
		return { host, pill };
	}

	private attach(host: HTMLElement): void {
		const fullscreen = document.fullscreenElement;
		const parent = supportsPopover || !fullscreen || fullscreen instanceof HTMLVideoElement ? document.documentElement : fullscreen;
		if (host.parentNode !== parent) parent.append(host);
		if (supportsPopover) {
			try {
				if (host.matches(":popover-open")) host.hidePopover();
				host.showPopover();
			} catch {
			}
		}
	}

	show(video: HTMLVideoElement, message: FeedbackMessage): void {
		const { host, pill } = this.ensure();

		let text = message.text;
		if (message.accumulate && this.hideTimer !== undefined && this.accumulated?.direction === message.accumulate.direction) {
			this.accumulated.seconds += message.accumulate.seconds;
			text = formatSkip(this.accumulated.direction, this.accumulated.seconds);
		} else {
			this.accumulated = message.accumulate ? { ...message.accumulate } : null;
		}

		pill.dataset.icon = message.icon;
		const icon = createElement(ICONS[message.icon]);
		icon.setAttribute("aria-hidden", "true");
		const label = document.createElement("span");
		label.textContent = text;
		pill.replaceChildren(icon, label);

		const rect = video.getBoundingClientRect();
		const top = Math.max(8, Math.min(window.innerHeight - 48, rect.top + Math.min(48, rect.height * 0.12)));
		const left = Math.max(60, Math.min(window.innerWidth - 60, rect.left + rect.width / 2));
		pill.style.top = `${top}px`;
		pill.style.left = `${left}px`;

		this.attach(host);
		const wasVisible = pill.classList.contains("show");
		pill.classList.add("show");
		if (wasVisible) {
			pill.classList.add("bump");
			setTimeout(() => pill.classList.remove("bump"), 90);
		}

		clearTimeout(this.hideTimer);
		this.hideTimer = window.setTimeout(() => this.hide(), VISIBLE_MS);
	}

	hide(): void {
		this.hideTimer = undefined;
		this.accumulated = null;
		this.pill?.classList.remove("show");
	}

	destroy(): void {
		clearTimeout(this.hideTimer);
		this.host?.remove();
		this.host = null;
		this.pill = null;
	}
}

export function formatSkip(direction: 1 | -1, seconds: number): string {
	const rounded = Math.round(seconds * 10) / 10;
	if (rounded >= 60 && rounded % 60 === 0) return `${direction > 0 ? "+" : "−"}${rounded / 60}m`;
	return `${direction > 0 ? "+" : "−"}${rounded}s`;
}
