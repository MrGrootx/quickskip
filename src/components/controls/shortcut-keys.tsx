import {
	ArrowBigUp,
	ArrowDown,
	ArrowLeft,
	ArrowRight,
	ArrowUp,
	ChevronUp,
	Command,
	CornerDownLeft,
	Delete,
	Option,
	Space,
	type LucideIcon,
} from "lucide-react";
import type { Shortcut } from "@/types/settings";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { keyLabel } from "@/utils/shortcuts";
import { IS_MAC } from "@/utils/platform";
import { cn } from "@/lib/utils";

type KeyPart = { icon: LucideIcon; label: string } | { text: string };

const KEY_ICONS: Partial<Record<string, LucideIcon>> = {
	ArrowLeft,
	ArrowRight,
	ArrowUp,
	ArrowDown,
	Space,
	Enter: CornerDownLeft,
	NumpadEnter: CornerDownLeft,
	Backspace: Delete,
};

function keyParts(shortcut: Shortcut): KeyPart[] {
	const parts: KeyPart[] = [];
	if (shortcut.ctrlKey) parts.push(IS_MAC ? { icon: ChevronUp, label: "Control" } : { text: "Ctrl" });
	if (shortcut.altKey) parts.push(IS_MAC ? { icon: Option, label: "Option" } : { text: "Alt" });
	if (shortcut.shiftKey) parts.push({ icon: ArrowBigUp, label: "Shift" });
	if (shortcut.metaKey) parts.push(IS_MAC ? { icon: Command, label: "Command" } : { text: "Win" });
	const icon = KEY_ICONS[shortcut.code];
	parts.push(icon ? { icon, label: shortcut.code } : { text: keyLabel(shortcut) });
	return parts;
}

interface ShortcutKeysProps {
	shortcut: Shortcut | null;
	className?: string;
	keyClassName?: string;
}

export function ShortcutKeys({ shortcut, className, keyClassName }: ShortcutKeysProps) {
	if (!shortcut) return <span className={cn("text-xs text-muted-foreground", className)}>Not set</span>;
	return (
		<KbdGroup className={className}>
			{keyParts(shortcut).map((part, index) => (
				<Kbd key={index} className={cn("h-6 min-w-6 border bg-secondary px-1.5 text-xs text-secondary-foreground [&_svg:not([class*='size-'])]:size-3.5", keyClassName)}>
					{"icon" in part ? <part.icon aria-label={part.label} /> : part.text}
				</Kbd>
			))}
		</KbdGroup>
	);
}
