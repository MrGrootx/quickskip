import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Shortcut } from "@/types/settings";
import { Button } from "@/components/ui/button";
import { ShortcutKeys } from "@/components/controls/shortcut-keys";
import { isModifierOnly, shortcutFromEvent } from "@/utils/shortcuts";
import { cn } from "@/lib/utils";

interface ShortcutRecorderProps {
	value: Shortcut | null;
	onChange: (shortcut: Shortcut | null) => void;
	label: string;
	conflict?: string | null;
	disabled?: boolean;
}

const hasModifier = (event: KeyboardEvent) => event.shiftKey || event.ctrlKey || event.altKey || event.metaKey;

export function ShortcutRecorder({ value, onChange, label, conflict, disabled }: ShortcutRecorderProps) {
	const [recording, setRecording] = useState(false);

	useEffect(() => {
		if (!recording) return;
		const onKeyDown = (event: KeyboardEvent) => {
			event.preventDefault();
			event.stopPropagation();
			if (isModifierOnly(event)) return;
			if (event.code === "Escape" && !hasModifier(event)) return setRecording(false);
			if ((event.code === "Backspace" || event.code === "Delete") && !hasModifier(event)) {
				onChange(null);
				return setRecording(false);
			}
			onChange(shortcutFromEvent(event));
			setRecording(false);
		};
		const cancel = () => setRecording(false);
		window.addEventListener("keydown", onKeyDown, true);
		window.addEventListener("blur", cancel);
		return () => {
			window.removeEventListener("keydown", onKeyDown, true);
			window.removeEventListener("blur", cancel);
		};
	}, [recording, onChange]);

	return (
		<div className="flex flex-col items-end gap-1">
			<div className="flex items-center gap-1">
				<Button
					variant="outline"
					disabled={disabled}
					onClick={() => setRecording((current) => !current)}
					onBlur={() => setRecording(false)}
					aria-label={`${label}: ${recording ? "press a key combination" : "change shortcut"}`}
					size="sm"
					className={cn("min-w-40", recording && "border-primary ring-[3px] ring-primary/30", conflict && !recording && "border-amber-500")}
				>
					{recording ? <span className="animate-pulse text-xs text-primary">Press keys… (Esc to cancel)</span> : <ShortcutKeys shortcut={value} />}
				</Button>
				<Button
					variant="outline"
					size="icon-sm"
					disabled={disabled || !value}
					onClick={() => onChange(null)}
					className="text-muted-foreground disabled:invisible"
					aria-label={`Clear ${label} shortcut`}
					title="Clear"
				>
					<X />
				</Button>
			</div>
			{conflict && <p className="text-xs text-amber-600 dark:text-amber-400">Also used by {conflict}</p>}
		</div>
	);
}
