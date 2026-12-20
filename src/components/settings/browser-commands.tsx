import { useEffect, useState } from "react";
import { browser } from "wxt/browser";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";

interface Command {
	name?: string;
	description?: string;
	shortcut?: string;
}

type CommandsWithSettings = typeof browser.commands & { openShortcutSettings?: () => Promise<void> };

async function openShortcutSettings(): Promise<void> {
	const commands = browser.commands as CommandsWithSettings;
	if (typeof commands.openShortcutSettings === "function") return commands.openShortcutSettings();
	const url = navigator.userAgent.includes("Edg/") ? "edge://extensions/shortcuts" : "chrome://extensions/shortcuts";
	await browser.tabs.create({ url });
}

export function BrowserCommands() {
	const [commands, setCommands] = useState<Command[]>([]);

	useEffect(() => {
		void browser.commands.getAll().then((all) => setCommands(all.filter((command) => command.description)));
	}, []);

	return (
		<div className="space-y-3">
			<p className="text-sm text-muted-foreground">
				These work even when a site captures the keyboard, but the browser manages them: they need a modifier key and are changed in the browser's own shortcut settings.
			</p>
			<ul className="divide-y rounded-md border">
				{commands.map((command) => (
					<li key={command.name} className="flex items-center justify-between gap-4 px-3 py-2 text-sm">
						<span>{command.description}</span>
						{command.shortcut ? <Kbd>{command.shortcut}</Kbd> : <span className="text-xs text-muted-foreground">Not set</span>}
					</li>
				))}
			</ul>
			<Button variant="outline" size="sm" onClick={() => void openShortcutSettings()}>
				<ExternalLink />
				Change browser shortcuts
			</Button>
		</div>
	);
}
