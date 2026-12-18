// Sveltia renders component dialogs outside the editor. Its field key connects
// the dialog to the exact inline placeholder, even with repeated citations.
export function trackCitationDialog(event: FocusEvent) {
    if (!(event.target instanceof Element)) return;
    const dialog = event.target.closest("dialog");
    if (dialog?.open && dialog.querySelector(`[data-component-path='["x-citation"]']`)) {
        dialog.addEventListener("close", restoreCitationCaret, { once: true });
    }
}

function restoreCitationCaret(event: Event) {
    const dialog = event.currentTarget as HTMLDialogElement;
    const key = dialog.querySelector<HTMLElement>('[data-key-path$=":source"]')?.dataset.keyPath;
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
