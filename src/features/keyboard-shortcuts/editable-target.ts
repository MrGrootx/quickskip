const KEY_CONSUMING_ROLES = new Set([
	"textbox",
	"searchbox",
	"combobox",
	"listbox",
	"slider",
	"spinbutton",
	"menu",
	"menubar",
	"menuitem",
	"menuitemcheckbox",
	"menuitemradio",
	"option",
	"tab",
	"tablist",
	"tree",
	"treegrid",
	"grid",
	"radiogroup",
]);

const ACTIVATABLE_SELECTOR = "button, a[href], summary, [role='button'], [role='link'], [role='checkbox'], [role='switch']";

function deepTarget(event: Event): Element | null {
	const first = event.composedPath()[0];
	return first instanceof Element ? first : null;
}

export function isEditableOrInteractiveTarget(event: KeyboardEvent, forSpace = false): boolean {
	if (event.isComposing) return true;
	const element = deepTarget(event);
	if (!element) return false;

	if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) return true;
	if (element instanceof HTMLElement && element.isContentEditable) return true;
	if (element instanceof HTMLIFrameElement || element instanceof HTMLObjectElement || element instanceof HTMLEmbedElement) return true;

	const withRole = element.closest("[role]");
	if (withRole && KEY_CONSUMING_ROLES.has(withRole.getAttribute("role") ?? "")) return true;

	if (forSpace && element.closest(ACTIVATABLE_SELECTOR)) return true;
	return false;
}
