import type { SpecDrawingFunc } from "./base.ts";
import { drawSky } from "./sky.ts";
import { drawHalo } from "./halo.ts";
import { drawSun } from "./sun.ts";
import { drawClouds } from "./clouds.ts";
import { drawGround } from "./ground.ts";
import type { DrawingProps } from "../canvases.ts";
import { drawImage } from "./image.ts";
import { drawStars } from "./stars.ts";
import { drawRain } from "./rain.ts";

export const DrawingSpec = {
    sky: drawSky,
    halo: drawHalo,
    sun: drawSun,
    clouds: drawClouds,
    ground: drawGround,
    image: drawImage,
    stars: drawStars,
    rain: drawRain,
};

export type AnySpec = Parameters<(typeof DrawingSpec)[keyof typeof DrawingSpec]>[0];

export function drawWithSpec(spec: AnySpec, props: DrawingProps) {
    // The discriminator selects the handler for this exact spec.
    const draw = DrawingSpec[spec.type] as SpecDrawingFunc<AnySpec>;
    return draw(spec, props);
}
