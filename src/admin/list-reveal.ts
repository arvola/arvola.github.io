/*
 * Clicking an element in a custom preview asks Sveltia to reveal the matching field by posting a
 * `highlight-editor-field` message. Sveltia renders list items only once they scroll into view, and
 * collapsed items render none of their fields, so it can't find a field in an item far from the
 * current scroll position: it scrolls towards the middle of the whole list and gives up. This
 * handler runs first, brings each list item on the key path into view, expands it and waits for
 * its fields to render, then posts the request again for Sveltia to finish.
 */

const TIMEOUT = 3000;
let passThrough: string | undefined;
let latest = 0;

type Step = "done" | "stuck" | (() => void);

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

function nextStep(pane: HTMLElement, keyPath: string): Step {
    const parts = keyPath.split(".");
    let item: HTMLElement | undefined;
    for (let depth = 1; depth < parts.length; depth++) {
        if (!/^\d+$/.test(parts[depth])) continue;
        const listPath = CSS.escape(parts.slice(0, depth).join("."));
        const list = pane.querySelector(`.field[data-key-path="${listPath}"] .item-list`);
        const wrapper = list?.children[Number(parts[depth])] as HTMLElement | undefined;
        const content = wrapper?.lastElementChild as HTMLElement | null | undefined;
        if (!wrapper || !content) return "stuck";
        if (content.classList.contains("placeholder")) return () => wrapper.scrollIntoView({ block: "center" });
        // The expander sits at the start of the header; the item's options menu button at the end
        // has `aria-expanded` as well
        const toggle = content.querySelector<HTMLButtonElement>(
            ':scope > .header > .start button[aria-controls][aria-expanded="false"]',
        );
        if (toggle && depth < parts.length - 1) return () => toggle.click();
        item = content;
    }
    if (!item || pane.querySelector(`.field[data-key-path="${CSS.escape(keyPath)}"]`)) return "done";
    // Once any field in the item has rendered, Sveltia can scroll through the rest of the item itself
    if (/^\d+$/.test(parts.at(-1)!) || item.querySelector(".field[data-key-path]")) return "done";
    const expandedItem = item;
    return () => expandedItem.scrollIntoView({ block: "start" });
}

async function reveal(pane: HTMLElement, keyPath: string, request: number, first: () => void) {
    const deadline = performance.now() + TIMEOUT;
    let step: Step = first;
    while (typeof step === "function" && performance.now() < deadline) {
        step();
        await nextFrame();
        if (request !== latest || !pane.isConnected) return;
        step = nextStep(pane, keyPath);
    }
}

export function revealListItemField(event: MessageEvent) {
    const { data } = event;
    if (event.source !== window || data?.type !== "highlight-editor-field") return;
    const { locale, keyPath } = data.payload ?? {};
    if (typeof locale !== "string" || typeof keyPath !== "string") return;
    const id = `${locale}\n${keyPath}`;
    if (passThrough === id) {
        passThrough = undefined;
        return;
    }
    const pane = document.querySelector<HTMLElement>(
        `.content-editor .pane[data-mode="edit"][data-locale="${CSS.escape(locale)}"]`,
    );
    const step = pane && nextStep(pane, keyPath);
    if (!pane || typeof step !== "function") return;
    event.stopImmediatePropagation();
    const request = ++latest;
    void reveal(pane, keyPath, request, step).then(() => {
        if (request !== latest) return;
        passThrough = id;
        window.postMessage(data, location.origin);
    });
}
