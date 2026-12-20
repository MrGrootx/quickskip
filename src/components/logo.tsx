import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden="true">
			<rect width="32" height="32" rx="8" className="fill-primary" />
			<path
				d="M9 10.5 14.5 16 9 21.5M16 10.5 21.5 16 16 21.5M24 10.5v11"
				fill="none"
				className="stroke-primary-foreground"
				strokeWidth="2.8"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
