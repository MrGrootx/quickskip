import { OptionGroup } from "@/components/controls/option-group";
import { SPEED_PRESETS } from "@/features/playback-speed/speeds";

export function SpeedControl({ value, onChange, disabled }: { value: number; onChange: (speed: number) => void; disabled?: boolean }) {
	const rounded = Math.round(value * 100) / 100;
	return (
		<OptionGroup
			aria-label="Playback speed"
			size="sm"
			disabled={disabled}
			value={(SPEED_PRESETS as readonly number[]).includes(rounded) ? rounded : null}
			onChange={onChange}
			options={SPEED_PRESETS.map((speed) => ({ value: speed, label: `${speed}×` }))}
		/>
	);
}
