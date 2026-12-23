const sourceFieldSelector = '[data-key-path$=":source"]';
const openCitationDialogs = new WeakSet<HTMLDialogElement>();

export function trackCitationDialog(event: FocusEvent) {
    if (!(event.target instanceof Element)) return;
    const dialog = event.target.closest("dialog");
    if (!dialog?.open || openCitationDialogs.has(dialog)) return;
    const fields = dialog.querySelector(`[data-component-path='["x-citation"]']`);
    if (!fields) return;

    openCitationDialogs.add(dialog);
    dialog.addEventListener("close", restoreCitationCaret, { once: true });

    const source = fields
        .querySelector(sourceFieldSelector)
        ?.querySelector<HTMLElement>('[role="combobox"], input[type="text"]');
    if (!source) return;
    const hasSource =
        source instanceof HTMLInputElement
            ? source.value
            : source.classList.contains("selected") && source.textContent?.trim();
    if (hasSource) return;

    source.focus();
    // Opening Sveltia's picker moves focus into its search box when available.
    if (source.matches('[role="combobox"][aria-expanded="false"]')) source.click();
}

function restoreCitationCaret(event: Event) {
    const dialog = event.currentTarget as HTMLDialogElement;
    openCitationDialogs.delete(dialog);
    // The field key connects the dialog to the exact inline placeholder.
    const key = dialog.querySelector<HTMLElement>(sourceFieldSelector)?.dataset.keyPath;
    if (!key || document.querySelector("dialog:modal")) return;

    const prefix = CSS.escape(key.slice(0, -"source".length));
    const citation = document.querySelector<HTMLElement>(
        `[data-component-name="x-citation"][data-key-path-prefix="${prefix}"]`,
    );
    const editor = citation?.closest<HTMLElement>('[data-lexical-editor][contenteditable="true"]');
    if (!citation || !editor) return;

    const range = document.createRange();
    range.setStartAfter(citation);
    range.collapse(true);
    editor.focus({ preventScroll: true });
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    citation.scrollIntoView({ block: "nearest", inline: "nearest" });
}
