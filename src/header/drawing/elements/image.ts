import type { SpecDrawingFunc } from "./base.ts";
import { img } from "../../../img.ts";

export interface ImageSpec {
    type: "image";
    alpha?: number;
    op?: GlobalCompositeOperation;
    image: string;
    x: number;
    y: number;
    width: number;
    height: number;
}

export const drawImage: SpecDrawingFunc<ImageSpec> = (spec, { ctx, requestRedraw }) => {
    const result = img(spec.image);

    if (result instanceof Promise) {
        result.then(requestRedraw);
    } else {
        if (spec.alpha) {
            ctx.globalAlpha = spec.alpha;
        }
        if (spec.op) {
            ctx.globalCompositeOperation = spec.op;
        }

        ctx.drawImage(result, spec.x, spec.y, spec.width, spec.height);
    }
};
