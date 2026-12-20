import { Gauge, Pause, RotateCcw, SkipForward, FastForward } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Settings, Shortcut, ShortcutAction } from "@/types/settings";
import { ShortcutKeys } from "@/components/controls/shortcut-keys";

interface Group {
	icon: LucideIcon;
	title: (s: Settings) => string;
	actions: [ShortcutAction] | [ShortcutAction, ShortcutAction];
}

const GROUPS: Group[] = [
	{
		icon: SkipForward,
		title: (s) => (s.backwardSeconds === s.forwardSeconds ? `Skip ${s.forwardSeconds}s` : `Skip −${s.backwardSeconds}s / +${s.forwardSeconds}s`),
		actions: ["skipBackward", "skipForward"],
	},
	{
		icon: FastForward,
		title: (s) => (s.largeBackwardSeconds === s.largeForwardSeconds ? `Skip ${s.largeForwardSeconds}s` : `Skip −${s.largeBackwardSeconds}s / +${s.largeForwardSeconds}s`),
		actions: ["skipBackwardLarge", "skipForwardLarge"],
	},
	{ icon: Gauge, title: (s) => `Speed ±${s.speedStep}×`, actions: ["speedDown", "speedUp"] },
	{ icon: Pause, title: () => "Play / pause", actions: ["togglePlay"] },
	{ icon: RotateCcw, title: () => "Reset speed", actions: ["speedReset"] },
];

function Keys({ shortcut }: { shortcut: Shortcut | null }) {
	if (!shortcut) return <span className="w-6 text-center text-xs text-muted-foreground">–</span>;
	return <ShortcutKeys shortcut={shortcut} />;
}

export function ShortcutSummary({ settings }: { settings: Settings }) {
	const shortcutOf = (action: ShortcutAction) => {
		const binding = settings.shortcuts[action];
		return binding.enabled ? binding.shortcut : null;
	};
	const visible = GROUPS.filter((group) => group.actions.some((action) => shortcutOf(action)));

	if (visible.length === 0) {
		return <p className="rounded-lg border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">No shortcuts set. Add some in Settings.</p>;
	}

	return (
		<ul className="divide-y overflow-hidden rounded-lg border bg-card">
			{visible.map(({ icon: Icon, title, actions }) => (
				<li key={actions[0]} className="flex items-center gap-3 px-3 py-2">
					<span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
						<Icon className="size-3.5" />
					</span>
					<span className="min-w-0 flex-1 truncate text-sm font-medium">{title(settings)}</span>
					<span className="flex items-center gap-1.5">
						<Keys shortcut={shortcutOf(actions[0])} />
						{actions[1] && (
							<>
								<span className="text-xs text-muted-foreground/60">/</span>
								<Keys shortcut={shortcutOf(actions[1])} />
							</>
						)}
					</span>
				</li>
			))}
		</ul>
	);
}
