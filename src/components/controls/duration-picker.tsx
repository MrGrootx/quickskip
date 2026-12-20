import { cn } from "@/lib/utils";
import { OptionGroup } from "./option-group";
import { NumberField } from "./number-field";
import { MAX_SKIP_SECONDS, MIN_SKIP_SECONDS, SKIP_PRESETS } from "@/services/storage/defaults";

interface DurationPickerProps {
	value: number;
	onChange: (seconds: number) => void;
	label: string;
	size?: "sm" | "default";
	className?: string;
}

const normalize = (seconds: number) => Math.round(Math.min(MAX_SKIP_SECONDS, Math.max(MIN_SKIP_SECONDS, seconds)) * 10) / 10;

export function DurationPicker({ value, onChange, label, size = "default", className }: DurationPickerProps) {
	const isPreset = (SKIP_PRESETS as readonly number[]).includes(value);
	return (
		<div className={cn("flex items-center gap-2", className)}>
			<OptionGroup
				aria-label={`${label} presets`}
				size={size}
				value={isPreset ? value : null}
				onChange={onChange}
				options={SKIP_PRESETS.map((seconds) => ({ value: seconds, label: `${seconds}s` }))}
			/>
			<NumberField
				label={`${label} custom seconds`}
				value={value}
				onCommit={onChange}
				normalize={normalize}
				suffix="s"
				min={MIN_SKIP_SECONDS}
				max={MAX_SKIP_SECONDS}
				size={size}
				highlighted={!isPreset}
			/>
		</div>
	);
}
