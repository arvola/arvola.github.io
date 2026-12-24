import type { ColorMap } from "./color.ts";

export interface Canvases {
    base: HTMLCanvasElement;
    overlay: HTMLCanvasElement;
}

export interface Contexts {
    base: CanvasRenderingContext2D;
    overlay: CanvasRenderingContext2D;
}

export interface Drawing {
    canvas: Canvases;
    ctx: Contexts;
    width: number;
    height: number;
    requestRedraw: (sceneKey: string) => void;
}

export interface DrawingProps {
    ctx: CanvasRenderingContext2D;
    c: ColorMap;
    width: number;
    height: number;
    requestRedraw: () => void;
}

export function getViewportWidth(): number {
    return Math.max(window.innerWidth, document.documentElement.clientWidth);
}

export function resizeCanvases(canvas: Canvases, ctx: Contexts, height: number) {
    // 50% extra to give a little room for resizing the window
    const width = Math.ceil(getViewportWidth() * 1.5);

    // Enlarge the canvases by the device pixel ratio to improve graphics quality
    for (const it of Object.values(canvas)) {
        it.width = width * devicePixelRatio;
        it.height = height * devicePixelRatio;
        it.style.width = `${width}px`;
    }

    // Scale the canvases to the right size after enlarging
    ctx.base.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.overlay.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

    ctx.base.clearRect(0, 0, width, height);

    return width;
}

export function initCanvases(canvas: Canvases) {
    const ctx: Contexts = {
        base: canvas.base.getContext("2d")!,
        overlay: canvas.overlay.getContext("2d")!,
    };

    return {
        canvas,
        ctx,
        width: resizeCanvases(canvas, ctx, 220),
        height: 220,
    };
}
