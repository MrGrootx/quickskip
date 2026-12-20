import { Gauge, Keyboard, Monitor, Moon, Palette, RotateCcw, SkipForward, SlidersHorizontal, Sun } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { OptionGroup } from "@/components/controls/option-group";
import { NumberField } from "@/components/controls/number-field";
import { DurationPicker } from "@/components/controls/duration-picker";
import { SettingRow, SwitchRow } from "@/components/settings/setting-row";
import { ShortcutList } from "@/components/settings/shortcut-list";
import { BrowserCommands } from "@/components/settings/browser-commands";
import { useSettings } from "@/hooks/use-settings";
import { useTheme } from "@/hooks/use-theme";
import { DEFAULT_SHORTCUTS } from "@/services/storage/defaults";
import { clampSpeed, formatSpeed, SPEED_PRESETS } from "@/features/playback-speed/speeds";
import { APP_NAME, APP_TAGLINE } from "@/utils/app-info";
import type { ThemePreference } from "@/types/settings";

const SECTIONS = [
	{ id: "general", label: "General", icon: SlidersHorizontal },
	{ id: "skip", label: "Skip controls", icon: SkipForward },
	{ id: "speed", label: "Playback speed", icon: Gauge },
	{ id: "shortcuts", label: "Keyboard shortcuts", icon: Keyboard },
	{ id: "appearance", label: "Appearance", icon: Palette },
] as const;

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: React.ReactNode }) {
	return (
		<Card id={id} className="scroll-mt-24 gap-2 py-4">
			<CardHeader className="gap-1 px-5">
				<CardTitle>{title}</CardTitle>
				{description && <CardDescription>{description}</CardDescription>}
			</CardHeader>
			<CardContent className="px-5">{children}</CardContent>
		</Card>
	);
}

export default function App() {
	const { settings, update } = useSettings();
	useTheme(settings?.theme);

	if (!settings) return null;

	return (
		<div className="min-h-screen bg-muted/30">
			<header className="sticky top-0 z-10 border-b bg-background/85 backdrop-blur">
				<div className="mx-auto flex max-w-5xl items-center gap-3 px-6 py-3">
					<Logo className="size-9" />
					<div className="flex-1">
						<h1 className="text-lg font-semibold leading-tight">{APP_NAME} Settings</h1>
						<p className="text-sm text-muted-foreground">{APP_TAGLINE}</p>
					</div>
					<Badge variant={settings.enabled ? "default" : "secondary"}>{settings.enabled ? "Active" : "Turned off"}</Badge>
				</div>
			</header>

			<div className="mx-auto grid max-w-5xl gap-8 px-6 py-8 md:grid-cols-[200px_1fr]">
				<nav className="hidden md:block" aria-label="Settings sections">
					<ul className="sticky top-24 space-y-1">
						{SECTIONS.map(({ id, label, icon: Icon }) => (
							<li key={id}>
								<a href={`#${id}`} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
									<Icon className="size-4" />
									{label}
								</a>
							</li>
						))}
					</ul>
				</nav>

				<main className="space-y-6">
					<Section id="general" title="General">
						<div className="divide-y">
							<SwitchRow title="Enable QuickSkip" description="Turn everything off without uninstalling. Shortcut: Alt + Shift + Q." checked={settings.enabled} onCheckedChange={(enabled) => update({ enabled })} />
							<SwitchRow
								title="Enable keyboard shortcuts"
								description="Pause page shortcuts while keeping the popup controls."
								checked={settings.shortcutsEnabled}
								onCheckedChange={(shortcutsEnabled) => update({ shortcutsEnabled })}
							/>
							<SwitchRow title="On-screen feedback" description="Show a small +5s / −5s indicator over the video." checked={settings.feedbackEnabled} onCheckedChange={(feedbackEnabled) => update({ feedbackEnabled })} />
						</div>
					</Section>

					<Section id="skip" title="Skip controls" description="Pick a preset or type any duration from 1 to 600 seconds.">
						<div className="divide-y">
							<SettingRow title="Skip backward" description="← by default">
								<DurationPicker label="Skip backward" value={settings.backwardSeconds} onChange={(backwardSeconds) => update({ backwardSeconds })} size="sm" className="w-[340px]" />
							</SettingRow>
							<SettingRow title="Skip forward" description="→ by default">
								<DurationPicker label="Skip forward" value={settings.forwardSeconds} onChange={(forwardSeconds) => update({ forwardSeconds })} size="sm" className="w-[340px]" />
							</SettingRow>
							<SettingRow title="Big skip backward" description="Shift + ← by default">
								<DurationPicker label="Big skip backward" value={settings.largeBackwardSeconds} onChange={(largeBackwardSeconds) => update({ largeBackwardSeconds })} size="sm" className="w-[340px]" />
							</SettingRow>
							<SettingRow title="Big skip forward" description="Shift + → by default">
								<DurationPicker label="Big skip forward" value={settings.largeForwardSeconds} onChange={(largeForwardSeconds) => update({ largeForwardSeconds })} size="sm" className="w-[340px]" />
							</SettingRow>
						</div>
					</Section>

					<Section id="speed" title="Playback speed">
						<div className="divide-y">
							<SwitchRow
								title="Remember playback speed"
								description="Start every video at your preferred speed."
								checked={settings.rememberSpeed}
								onCheckedChange={(rememberSpeed) => update({ rememberSpeed })}
							/>
							{settings.rememberSpeed && (
							<SettingRow title="Preferred speed" description={`New videos start at ${formatSpeed(settings.playbackSpeed)}`}>
								<div className="flex items-center gap-2">
									<OptionGroup
										size="sm"
										className="w-[380px]"
										aria-label="Preferred speed"
										value={(SPEED_PRESETS as readonly number[]).includes(settings.playbackSpeed) ? settings.playbackSpeed : null}
										onChange={(playbackSpeed) => update({ playbackSpeed })}
										options={SPEED_PRESETS.map((speed) => ({ value: speed, label: `${speed}×` }))}
									/>
									<NumberField
										label="Custom preferred speed"
										value={settings.playbackSpeed}
										onCommit={(playbackSpeed) => update({ playbackSpeed })}
										normalize={clampSpeed}
										suffix="×"
										step={0.05}
										min={0.1}
										max={16}
										size="sm"
										highlighted={!(SPEED_PRESETS as readonly number[]).includes(settings.playbackSpeed)}
									/>
								</div>
							</SettingRow>
							)}
							<SettingRow title="Speed step" description="How much the faster / slower shortcuts change the speed.">
								<OptionGroup
									size="sm"
									aria-label="Speed step"
									value={settings.speedStep}
									onChange={(speedStep) => update({ speedStep })}
									options={[0.1, 0.25, 0.5].map((step) => ({ value: step, label: `${step}×` }))}
									className="w-48"
								/>
							</SettingRow>
						</div>
					</Section>

					<Section id="shortcuts" title="Keyboard shortcuts" description="Click a shortcut and press a new key combination. Backspace clears it. Shortcuts are ignored while you type in text fields.">
						<ShortcutList settings={settings} onChange={(shortcuts) => update({ shortcuts })} />
						<div className="mt-4 flex justify-end">
							<Button variant="outline" size="sm" onClick={() => update({ shortcuts: DEFAULT_SHORTCUTS })}>
								<RotateCcw />
								Restore default shortcuts
							</Button>
						</div>
						<Separator className="my-6" />
						<div>
							<h3 className="mb-2 text-sm font-semibold">Browser-level shortcuts</h3>
							<BrowserCommands />
						</div>
					</Section>

					<Section id="appearance" title="Appearance" description="Theme for the popup and this page.">
						<OptionGroup<ThemePreference>
							aria-label="Theme"
							value={settings.theme}
							onChange={(theme) => update({ theme })}
							size="sm"
							options={[
								{ value: "light", label: <span className="flex items-center justify-center gap-1.5"><Sun className="size-4" />Light</span> },
								{ value: "dark", label: <span className="flex items-center justify-center gap-1.5"><Moon className="size-4" />Dark</span> },
								{ value: "system", label: <span className="flex items-center justify-center gap-1.5"><Monitor className="size-4" />System</span> },
							]}
						/>
					</Section>
				</main>
			</div>
		</div>
	);
}
