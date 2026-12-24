import { positionAdjust, positionKitty } from "./kitty.ts";
import type { Drawing } from "./canvases.ts";
import { type AnySpec, drawWithSpec } from "./elements/index.ts";
import type { ColorMap } from "./color.ts";

export function drawSpec(drawing: Drawing, c: ColorMap, spec: AnySpec[], sceneKey: string) {
    const { ctx, canvas, width, height } = drawing;

    // If the kitty has not been positioned yet, do that now
    if (positionAdjust.offsetX === 1) {
        const bounds = canvas.base.getBoundingClientRect();
        positionAdjust.offsetX = bounds.left + 40 + window.scrollX;
        positionAdjust.offsetY = bounds.top + 69 + window.scrollY;
        positionKitty();
    }

    ctx.overlay.clearRect(0, 0, width, height);

    for (const it of spec) {
        let context = ctx.base;
        if ("layer" in it) {
            switch (it.layer) {
                case "overlay":
                    context = ctx.overlay;
                    break;
            }
        }
        context.save();
        try {
            drawWithSpec(it, { ctx: context, c, width, height, requestRedraw: () => drawing.requestRedraw(sceneKey) });
        } finally {
            context.restore();
        }
    }
}
