// Keep the original fragment links usable before JS loads and for modified clicks.
export function enhanceReferences(column: HTMLElement, dialog: HTMLDialogElement) {
    const title = dialog.querySelector("h2")!;
    const body = dialog.querySelector<HTMLElement>(".reference-body")!;
    const close = dialog.querySelector("button")!;
    let active: HTMLAnchorElement | undefined;

    function dismiss(restoreFocus: boolean) {
        if (!active) return;
        dialog.close();
        active.setAttribute("aria-expanded", "false");
        if (restoreFocus) active.focus({ preventScroll: true });
        active = undefined;
    }

    function place() {
        if (!active) return;
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const left = column.getBoundingClientRect().right + rem;
        // Leave one rem on both sides of a card at least 16rem wide.
        const side = document.documentElement.clientWidth - left >= 17 * rem;
        dialog.toggleAttribute("data-side", side);
        if (side) {
            dialog.style.setProperty("--left", `${left}px`);
            const bottomLimit = window.innerHeight - dialog.offsetHeight - rem;
            const top = Math.max(rem, Math.min(active.getBoundingClientRect().top - rem, bottomLimit));
            dialog.style.setProperty("--top", `${top}px`);
        }
    }

    for (const link of column.querySelectorAll<HTMLAnchorElement>(".term-ref, .note-ref > a")) {
        const target = document.getElementById(link.hash.slice(1));
        if (!target) continue;
        const label = target.querySelector("dt > span")?.textContent ?? link.getAttribute("aria-label");
        const content = target.querySelector("dd") ?? target;
        if (!label) continue;
        link.setAttribute("role", "button");
        link.setAttribute("aria-haspopup", "dialog");
        link.setAttribute("aria-expanded", "false");
        link.addEventListener("keydown", (event) => {
            if (event.key !== " ") return;
            event.preventDefault();
            if (!event.repeat) link.click();
        });
        link.addEventListener("click", (event) => {
            if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            if (active === link) return dismiss(true);
            dismiss(false);
            active = link;
            title.textContent = label;
            body.replaceChildren(...Array.from(content.childNodes, (node) => node.cloneNode(true)));
            body.querySelector('[role="doc-backlink"]')?.remove();
            link.setAttribute("aria-expanded", "true");
            dialog.show();
            dialog.scrollTop = 0;
            place();
        });
    }

    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, { passive: true });
    close.addEventListener("click", () => dismiss(true));
    document.addEventListener("click", (event) => {
        if (!active || !(event.target instanceof Node)) return;
        if (!dialog.contains(event.target) && !active.contains(event.target)) dismiss(false);
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !event.defaultPrevented) dismiss(true);
    });
    // Keep Tab within the card while the reader is using its controls.
    dialog.addEventListener("keydown", (event) => {
        if (event.key !== "Tab") return;
        const links = body.querySelectorAll<HTMLAnchorElement>("a[href]");
        const last = links[links.length - 1] ?? close;
        if (event.shiftKey && (event.target === title || event.target === close)) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && event.target === last) {
            event.preventDefault();
            close.focus();
        }
    });
}
