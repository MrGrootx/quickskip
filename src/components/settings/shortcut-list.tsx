import { useCallback } from "react";
import { ACTION_LABELS, SHORTCUT_ACTIONS, type Settings, type Shortcut, type ShortcutAction } from "@/types/settings";
import { Switch } from "@/components/ui/switch";
import { sameShortcut } from "@/utils/shortcuts";
import { ShortcutRecorder } from "./shortcut-recorder";

const DESCRIPTIONS: Partial<Record<ShortcutAction, (s: Settings) => string>> = {
	skipBackward: (s) => `Jump back ${s.backwardSeconds}s`,
	skipForward: (s) => `Jump ahead ${s.forwardSeconds}s`,
	skipBackwardLarge: (s) => `Jump back ${s.largeBackwardSeconds}s`,
	skipForwardLarge: (s) => `Jump ahead ${s.largeForwardSeconds}s`,
	togglePlay: () => "Off by default: Space also scrolls pages and presses buttons",
	speedDown: (s) => `Decrease by ${s.speedStep}×`,
	speedUp: (s) => `Increase by ${s.speedStep}×`,
	speedReset: () => "Back to 1×",
};

interface ShortcutListProps {
	settings: Settings;
	onChange: (shortcuts: Settings["shortcuts"]) => void;
}

export function ShortcutList({ settings, onChange }: ShortcutListProps) {
	const { shortcuts } = settings;

	const setBinding = useCallback(
		(action: ShortcutAction, patch: Partial<{ enabled: boolean; shortcut: Shortcut | null }>) => {
			onChange({ ...shortcuts, [action]: { ...shortcuts[action], ...patch } });
		},
		[shortcuts, onChange],
	);

	const conflictFor = (action: ShortcutAction): string | null => {
		const own = shortcuts[action];
		if (!own.enabled || !own.shortcut) return null;
		const other = SHORTCUT_ACTIONS.find((candidate) => candidate !== action && shortcuts[candidate].enabled && sameShortcut(shortcuts[candidate].shortcut, own.shortcut));
		return other ? `“${ACTION_LABELS[other]}”` : null;
	};

	return (
		<div className="divide-y">
			{SHORTCUT_ACTIONS.map((action) => {
				const binding = shortcuts[action];
				return (
					<div key={action} className="flex items-center gap-4 py-2.5">
						<Switch checked={binding.enabled} onCheckedChange={(enabled) => setBinding(action, { enabled })} aria-label={`Enable ${ACTION_LABELS[action]}`} />
						<div className="min-w-0 flex-1">
							<p className="text-sm font-medium">{ACTION_LABELS[action]}</p>
							<p className="text-sm text-muted-foreground">{DESCRIPTIONS[action]?.(settings)}</p>
						</div>
						<ShortcutRecorder
							label={ACTION_LABELS[action]}
							value={binding.shortcut}
							disabled={!binding.enabled}
							conflict={conflictFor(action)}
							onChange={(shortcut) => setBinding(action, { shortcut })}
						/>
					</div>
				);
			})}
		</div>
	);
}
