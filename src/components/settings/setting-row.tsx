import { useId } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface SettingRowProps {
	title: string;
	description?: React.ReactNode;
	children: React.ReactNode;
	className?: string;
}

export function SettingRow({ title, description, children, className }: SettingRowProps) {
	return (
		<div className={cn("flex items-center justify-between gap-6 py-2.5", className)}>
			<div className="min-w-0 space-y-1">
				<p className="text-sm font-medium leading-none">{title}</p>
				{description && <p className="text-sm text-muted-foreground">{description}</p>}
			</div>
			<div className="shrink-0">{children}</div>
		</div>
	);
}

interface SwitchRowProps {
	title: string;
	description?: React.ReactNode;
	checked: boolean;
	onCheckedChange: (value: boolean) => void;
	disabled?: boolean;
}

export function SwitchRow({ title, description, checked, onCheckedChange, disabled }: SwitchRowProps) {
	const id = useId();
	return (
		<div className="flex items-center justify-between gap-6 py-2.5">
			<div className="min-w-0 space-y-1">
				<Label htmlFor={id} className="cursor-pointer">
					{title}
				</Label>
				{description && <p className="text-sm text-muted-foreground">{description}</p>}
			</div>
			<Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
		</div>
	);
}
