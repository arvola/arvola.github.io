import { afterEach, describe, expect, it, vi } from "vitest";
import { revealListItemField } from "../src/admin/workarounds/list-reveal.ts";

function editor() {
    // Node accepts a MessagePort as a MessageEvent source.
    const target = new MessageChannel().port1;
    const scrollIntoView = vi.fn();
    const placeholder = { classList: { contains: () => true } };
    const list = { children: [{ lastElementChild: placeholder, scrollIntoView }] };
    const pane = { isConnected: true, querySelector: vi.fn().mockReturnValueOnce(list) };
    vi.stubGlobal("window", target);
    vi.stubGlobal("location", { href: "/admin/#/works" });
    vi.stubGlobal("document", { querySelector: () => pane });
    vi.stubGlobal("CSS", { escape: (value: string) => value });
    vi.stubGlobal("requestAnimationFrame", queueMicrotask);

    const delivered: string[] = [];
    target.addEventListener("message", (event) => revealListItemField(event as MessageEvent));
    target.addEventListener("message", (event) => delivered.push((event as MessageEvent).data.payload.keyPath));
    function click(keyPath: string) {
        const data = { type: "highlight-editor-field", payload: { keyPath, locale: "en" } };
        target.dispatchEvent(new MessageEvent("message", { source: target, data }));
    }
    return { click, delivered, pane, scrollIntoView };
}

const afterFrames = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("preview list navigation", () => {
    afterEach(() => {
        window.close();
        vi.unstubAllGlobals();
    });

    it("scrolls to a lazy row before handing its field back to Sveltia once", async () => {
        const { click, delivered, scrollIntoView } = editor();
        click("works.0.title");
        expect(scrollIntoView).toHaveBeenCalledOnce();
        expect(delivered).toEqual([]);
        await afterFrames();
        expect(delivered).toEqual(["works.0.title"]);
    });

    it("cancels a pending reveal when the next field is already visible", async () => {
        const { click, delivered } = editor();
        click("works.0.title");
        click("title");
        await afterFrames();
        expect(delivered).toEqual(["title"]);
    });

    it.each(["detached pane", "changed entry"])("does not replay after leaving the editor (%s)", async (change) => {
        const { click, delivered, pane } = editor();
        click("works.0.title");
        if (change === "detached pane") pane.isConnected = false;
        else location.href = "/admin/#/other";
        await afterFrames();
        expect(delivered).toEqual([]);
    });
});
