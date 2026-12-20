import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

export interface Option<T> {
	value: T;
	label: React.ReactNode;
}

interface OptionGroupProps<T> {
	options: Option<T>[];
	value: T | null;
	onChange: (value: T) => void;
	"aria-label": string;
	size?: "sm" | "default";
	className?: string;
	disabled?: boolean;
}

export function OptionGroup<T extends string | number>({ options, value, onChange, size = "default", className, disabled, ...aria }: OptionGroupProps<T>) {
	return (
		<ToggleGroup
			type="single"
			variant="outline"
			size={size}
			disabled={disabled}
			aria-label={aria["aria-label"]}
			value={value === null ? "" : String(value)}
			onValueChange={(next) => {
				const match = options.find((option) => String(option.value) === next);
				if (match) onChange(match.value);
			}}
			className={cn("w-full", className)}
		>
			{options.map((option) => (
				<ToggleGroupItem
					key={String(option.value)}
					value={String(option.value)}
					className={cn("flex-1 tabular-nums data-[state=on]:bg-primary data-[state=on]:text-primary-foreground", size === "sm" && "h-7 px-1.5 text-xs")}
				>
					{option.label}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
