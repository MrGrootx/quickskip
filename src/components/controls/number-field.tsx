import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface NumberFieldProps {
	value: number;
	onCommit: (value: number) => void;
	normalize: (value: number) => number;
	suffix: string;
	label: string;
	step?: number;
	min?: number;
	max?: number;
	size?: "sm" | "default";
	highlighted?: boolean;
	disabled?: boolean;
}

export function NumberField({ value, onCommit, normalize, suffix, label, step = 1, min, max, size = "default", highlighted, disabled }: NumberFieldProps) {
	const [draft, setDraft] = useState(String(value));
	useEffect(() => setDraft(String(value)), [value]);

	const commit = () => {
		const parsed = Number(draft);
		if (draft.trim() === "" || !Number.isFinite(parsed)) return setDraft(String(value));
		const next = normalize(parsed);
		setDraft(String(next));
		if (next !== value) onCommit(next);
	};

	return (
		<div className="relative shrink-0">
			<Input
				type="number"
				inputMode="decimal"
				aria-label={label}
				step={step}
				min={min}
				max={max}
				disabled={disabled}
				value={draft}
				onChange={(event) => setDraft(event.target.value)}
				onBlur={commit}
				onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
				className={cn(
					"pr-6 text-right tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
					size === "sm" ? "h-7 w-16 text-xs md:text-xs" : "w-20",
					highlighted && "border-primary",
				)}
			/>
			<span className={cn("pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground", size === "sm" ? "text-xs" : "text-sm")}>{suffix}</span>
		</div>
	);
}
