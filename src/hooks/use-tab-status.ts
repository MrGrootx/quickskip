import { useCallback, useEffect, useState } from "react";
import type { ActiveVideoState } from "@/services/browser/messages";
import { collectTabStatus, getActiveTabId } from "@/services/browser/tabs";

export type TabVideoStatus =
	| { kind: "loading" }
	| { kind: "unavailable" }
	| { kind: "no-video"; hostname: string }
	| { kind: "found"; hostname: string; videoCount: number; active: ActiveVideoState | null };

export function useTabStatus() {
	const [tabId, setTabId] = useState<number | null>(null);
	const [status, setStatus] = useState<TabVideoStatus>({ kind: "loading" });

	const refresh = useCallback(async () => {
		const id = await getActiveTabId();
		setTabId(id);
		if (id === null) return setStatus({ kind: "unavailable" });

		const result = await collectTabStatus(id);
		if (!result.reachable) return setStatus({ kind: "unavailable" });

		const top = result.frames.find((frame) => frame.isTopFrame);
		const hostname = top?.hostname ?? result.frames[0]?.hostname ?? "";
		const videoCount = result.frames.reduce((sum, frame) => sum + frame.videoCount, 0);
		if (videoCount === 0) return setStatus({ kind: "no-video", hostname });

		const actives = result.frames.map((frame) => frame.active).filter((state): state is ActiveVideoState => state !== null);
		const active = actives.find((state) => !state.paused) ?? actives[0] ?? null;
		setStatus({ kind: "found", hostname, videoCount, active });
	}, []);

	useEffect(() => {
		void refresh();
	}, [refresh]);

	return { tabId, status, refresh };
}
