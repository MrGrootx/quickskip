import { CircleSlash, Loader2, MonitorPlay, RefreshCw, ShieldOff } from "lucide-react";
import type { TabVideoStatus } from "@/hooks/use-tab-status";
import { Button } from "@/components/ui/button";
import { formatSpeed } from "@/features/playback-speed/speeds";
import { cn } from "@/lib/utils";

function describe(status: TabVideoStatus): { icon: React.ReactNode; title: string; detail: string; tone: "ok" | "muted" } {
	switch (status.kind) {
		case "loading":
			return { icon: <Loader2 className="animate-spin" />, title: "Looking for videos…", detail: "Checking this page", tone: "muted" };
		case "unavailable":
			return { icon: <ShieldOff />, title: "Not running on this page", detail: "Reload the page. Browser pages can't be used.", tone: "muted" };
		case "no-video":
			return { icon: <CircleSlash />, title: "No controllable video", detail: `${status.hostname || "This page"} has no HTML5 video on screen`, tone: "muted" };
		case "found": {
			const count = `${status.videoCount} video${status.videoCount === 1 ? "" : "s"} detected`;
			const active = status.active;
			let detail = status.hostname;
			if (active) {
				const state = active.isLive ? (active.seekable ? "Live (seekable)" : "Live · can't seek") : !active.hasMetadata ? "Loading" : active.paused ? "Paused" : "Playing";
				detail = `${state} · ${formatSpeed(active.playbackRate)}${status.hostname ? ` · ${status.hostname}` : ""}`;
			}
			return { icon: <MonitorPlay />, title: count, detail, tone: "ok" };
		}
	}
}

export function VideoStatus({ status, onRefresh }: { status: TabVideoStatus; onRefresh: () => void }) {
	const { icon, title, detail, tone } = describe(status);
	return (
		<div className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5" aria-live="polite">
			<div
				className={cn(
					"flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4",
					tone === "ok" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
				)}
			>
				{icon}
			</div>
			<div className="min-w-0 flex-1">
				<p className="truncate text-sm font-medium">{title}</p>
				<p className="truncate text-xs text-muted-foreground">{detail}</p>
			</div>
			<Button variant="outline" size="icon-sm" onClick={onRefresh} title="Check again" aria-label="Check again for videos">
				<RefreshCw />
			</Button>
		</div>
	);
}
