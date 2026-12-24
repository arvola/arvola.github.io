import { trackCitationDialog } from "./citation-focus.ts";
import { revealListItemField } from "./list-reveal.ts";

export function installEditorWorkarounds() {
    // Keep the browser menu available before Sveltia's app shell can cancel it.
    document.addEventListener("contextmenu", (event) => event.stopPropagation(), { capture: true });
    document.addEventListener("focusin", trackCitationDialog);
    // Listen before Sveltia mounts the editor and registers its own message handler.
    window.addEventListener("message", revealListItemField);

    new MutationObserver((changes) => {
        if (
            changes.some(
                ({ target, addedNodes }) =>
                    (target instanceof Element && target.closest(".buttons")) ||
                    Array.from(addedNodes).some(
                        (node) => node instanceof Element && node.querySelector("form.additions"),
                    ),
            )
        ) {
            updateSignInOptions();
        }
    }).observe(document.body, { childList: true, subtree: true });
}

// Sveltia mounts a fresh form when returning from setup or signing out.
// Keep the DOM and Tab order aligned, even when GitHub arrives later.
export function updateSignInOptions() {
    const form = document.querySelector(".buttons > form.additions:has(input[name=username])");
    const buttons = form?.parentElement;
    const existing = document.querySelector(".alternative-sign-in");
    if (!form || !buttons) {
        // The moved button is outside the range Svelte clears on screen changes.
        document.querySelector(".buttons > .github-sign-in")?.remove();
        existing?.remove();
        return;
    }

    const provider = buttons.querySelector(":scope > button.secondary");
    if (provider?.textContent?.includes("GitHub")) {
        provider.classList.add("github-sign-in");
        if (buttons.firstElementChild !== provider) buttons.prepend(provider);
    }
    if (existing?.parentElement === buttons) return;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "alternative-sign-in";
    toggle.textContent = "Alternative sign-in methods";
    toggle.ariaExpanded = String(!!form.querySelector("[role=alert], [role=status]"));
    toggle.onclick = () => {
        toggle.ariaExpanded = String(toggle.ariaExpanded !== "true");
    };
    if (provider?.classList.contains("github-sign-in")) provider.after(toggle);
    else buttons.prepend(toggle);
}
