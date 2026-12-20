import { useEffect, useState } from "react";
import { browser } from "wxt/browser";
import { Settings2 } from "lucide-react";
import { Logo } from "@/components/logo";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { DurationPicker } from "@/components/controls/duration-picker";
import { VideoStatus } from "@/components/popup/video-status";
import { SpeedControl } from "@/components/popup/speed-control";
import { ShortcutSummary } from "@/components/popup/shortcut-summary";
import { useSettings } from "@/hooks/use-settings";
import { useTheme } from "@/hooks/use-theme";
import { useTabStatus } from "@/hooks/use-tab-status";
import { sendToTab } from "@/services/browser/tabs";
import { cn } from "@/lib/utils";

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
	return (
		<section className="space-y-2">
			<div className="flex items-center justify-between">
				<h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
				{aside}
			</div>
			{children}
		</section>
	);
}

export default function App() {
	const { settings, update } = useSettings();
	const { tabId, status, refresh } = useTabStatus();
	const [speed, setSpeedState] = useState<number | null>(null);
	useTheme(settings?.theme);

	useEffect(() => {
		if (status.kind === "found" && status.active) setSpeedState(status.active.playbackRate);
	}, [status]);

	if (!settings) return <div className="h-[420px] w-[340px]" />;

	const hasVideo = status.kind === "found";
	const currentSpeed = speed ?? settings.playbackSpeed;

	const changeSpeed = (next: number) => {
		setSpeedState(next);
		if (tabId !== null) void sendToTab(tabId, { type: "qs:set-speed", speed: next });
		if (settings.rememberSpeed) update({ playbackSpeed: next });
	};

	return (
		<main className="w-[340px] space-y-4 p-4">
			<header className="flex items-center gap-3">
				<Logo className="size-9" />
				<div className="min-w-0 flex-1">
					<h1 className="text-base font-semibold leading-tight">QuickSkip</h1>
					<p className="text-xs text-muted-foreground">Skip through videos your way.</p>
				</div>
				<Switch checked={settings.enabled} onCheckedChange={(enabled) => update({ enabled })} aria-label="Enable QuickSkip" />
			</header>

			<div className={cn("space-y-4 transition-opacity", !settings.enabled && "pointer-events-none opacity-45")} aria-disabled={!settings.enabled}>
				<VideoStatus status={status} onRefresh={() => void refresh()} />

				<Section title="Skip backward">
					<DurationPicker label="Skip backward" size="sm" value={settings.backwardSeconds} onChange={(backwardSeconds) => update({ backwardSeconds })} />
				</Section>

				<Section title="Skip forward">
					<DurationPicker label="Skip forward" size="sm" value={settings.forwardSeconds} onChange={(forwardSeconds) => update({ forwardSeconds })} />
				</Section>

				<Section title="Playback speed" aside={!hasVideo && <span className="text-[11px] text-muted-foreground">No video to change</span>}>
					<SpeedControl value={currentSpeed} onChange={changeSpeed} disabled={!hasVideo} />
				</Section>

				<Section
					title="Shortcuts"
					aside={
						<label className="flex cursor-pointer items-center gap-2 text-[11px] text-muted-foreground">
							{settings.shortcutsEnabled ? "On" : "Paused"}
							<Switch
								checked={settings.shortcutsEnabled}
								onCheckedChange={(shortcutsEnabled) => update({ shortcutsEnabled })}
								aria-label="Keyboard shortcuts"
								size="sm"
								className="ml-0.5"
							/>
						</label>
					}
				>
					<div className={cn("transition-opacity", !settings.shortcutsEnabled && "opacity-50")}>
						<ShortcutSummary settings={settings} />
					</div>
				</Section>
			</div>

			<Separator />
			<footer className="flex items-center justify-between">
				<span className="text-[11px] text-muted-foreground">Ignored while typing in text fields</span>
				<Button variant="outline" size="sm" onClick={() => void browser.runtime.openOptionsPage().then(() => window.close())}>
					<Settings2 />
					Settings
				</Button>
			</footer>
		</main>
	);
}
