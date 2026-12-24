// Sveltia sends focus back to the editing field on preview clicks and Enter.
export function keepPreviewFocus(controls: HTMLElement) {
    controls.addEventListener("click", (event) => event.stopPropagation());
    controls.addEventListener("keydown", (event) => {
        if (event.key === "Enter") event.stopPropagation();
    });
}

// renderRichText checks instanceof HTMLElement in the CMS window.
// Create its target here before inserting it into the preview iframe.
export function replaceRichTextTarget(placeholder: Element) {
    const target = document.createElement("div");
    target.className = placeholder.className;
    placeholder.replaceWith(target);
    return target;
}
