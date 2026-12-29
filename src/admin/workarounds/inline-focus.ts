const inlineFields = { "x-citation": "source", "x-explainer": "term" };
const trackedDialogs = new WeakSet<HTMLDialogElement>();

export function trackInlineDialog(event: FocusEvent) {
    if (!(event.target instanceof Element)) return;
    const dialog = event.target.closest("dialog");
    if (!dialog?.open || trackedDialogs.has(dialog)) return;

    for (const [component, name] of Object.entries(inlineFields)) {
        const field = dialog.querySelector<HTMLElement>(
            `[data-component-path='["${component}"]'] [data-key-path$=":${name}"]`,
        );
        const key = field?.dataset.keyPath;
        if (!field || !key) continue;

        // A field like body:c71:term identifies the exact placeholder, even for repeated terms.
        const prefix = key.slice(0, -name.length);
        trackedDialogs.add(dialog);
        dialog.addEventListener(
            "close",
            () => {
                trackedDialogs.delete(dialog);
                restoreCaret(component, prefix);
            },
            { once: true },
        );
        if (component === "x-citation") openSourcePicker(field);
        return;
    }
}

function openSourcePicker(field: HTMLElement) {
    const source = field.querySelector<HTMLElement>('[role="combobox"], input[type="text"]');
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

function restoreCaret(component: string, prefix: string) {
    if (document.querySelector("dialog:modal")) return;

    const marker = document.querySelector<HTMLElement>(
        `[data-component-name="${component}"][data-key-path-prefix="${CSS.escape(prefix)}"]`,
    );
    const editor = marker?.closest<HTMLElement>('[data-lexical-editor][contenteditable="true"]');
    if (!marker || !editor) return;

    const range = document.createRange();
    range.setStartAfter(marker);
    range.collapse(true);
    editor.focus({ preventScroll: true });
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    marker.scrollIntoView({ block: "nearest", inline: "nearest" });
}
