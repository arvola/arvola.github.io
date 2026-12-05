import {
    Drawing,
    getViewportWidth,
    initCanvases,
    resizeCanvases,
} from "./drawing/canvases.ts";
import { colorsFromCanvas } from "./drawing/color.ts";
import { cloudyDay, daytimeSpec, overcastDay, rainyDay } from "./daytime.ts";
import { drawSpec } from "./drawing/draw.ts";
import {
    eveningCloudy,
    eveningOvercast,
    eveningRain,
    eveningSpec,
} from "./evening.ts";
import {
    cloudyNightSpec,
    nightRain,
    nightSpec,
    overcastNight,
} from "./night.ts";
import { AnySpec } from "./drawing/elements";
import { kittyDescriptions, sceneDescriptions } from "./descriptions.ts";
import { setKittyDescription } from "./drawing/kitty.ts";

export interface TimeOfDay {
    clear: AnySpec[];
    cloudy: AnySpec[];
    overcast: AnySpec[];
    rain: AnySpec[];
}

export interface Season {
    day: TimeOfDay;
    evening: TimeOfDay;
    night: TimeOfDay;
}

export interface Scenes {
    spring: Season;
    summer: Season;
    autumn: Season;
    winter: Season;
}

export const scenes: Scenes = {
    spring: {
        day: {
            clear: daytimeSpec,
            cloudy: cloudyDay,
            overcast: overcastDay,
            rain: rainyDay,
        },
        evening: {
            clear: eveningSpec,
            cloudy: eveningCloudy,
            overcast: eveningOvercast,
            rain: eveningRain,
        },
        night: {
            clear: nightSpec,
            cloudy: cloudyNightSpec,
            overcast: overcastNight,
            rain: nightRain,
        },
    },
    summer: {
        day: {
            clear: daytimeSpec,
            cloudy: cloudyDay,
            overcast: overcastDay,
            rain: rainyDay,
        },
        evening: {
            clear: eveningSpec,
            cloudy: eveningCloudy,
            overcast: eveningOvercast,
            rain: eveningRain,
        },
        night: {
            clear: nightSpec,
            cloudy: cloudyNightSpec,
            overcast: overcastNight,
            rain: nightRain,
        },
    },
    autumn: {
        day: {
            clear: daytimeSpec,
            cloudy: cloudyDay,
            overcast: overcastDay,
            rain: rainyDay,
        },
        evening: {
            clear: eveningSpec,
            cloudy: eveningCloudy,
            overcast: eveningOvercast,
            rain: eveningRain,
        },
        night: {
            clear: nightSpec,
            cloudy: cloudyNightSpec,
            overcast: overcastNight,
            rain: nightRain,
        },
    },
    winter: {
        day: {
            clear: daytimeSpec,
            cloudy: cloudyDay,
            overcast: overcastDay,
            rain: rainyDay,
        },
        evening: {
            clear: eveningSpec,
            cloudy: eveningCloudy,
            overcast: eveningOvercast,
            rain: eveningRain,
        },
        night: {
            clear: nightSpec,
            cloudy: cloudyNightSpec,
            overcast: overcastNight,
            rain: nightRain,
        },
    },
};

export type SceneType = keyof typeof scenes;
export const Styles = Object.keys(scenes) as SceneType[];

let drawing: Drawing;
let currentScene: [keyof Scenes, keyof Season, keyof TimeOfDay] | null = null;

export function redrawIfNeeded() {
    if (!drawing || !currentScene) {
        return;
    }

    if (getViewportWidth() > drawing.width) {
        resizeCanvases(drawing);
        drawScene(...currentScene);
    }
}

function updateSceneDescriptions(
    time: keyof Season,
    weather: keyof TimeOfDay,
) {
    const caption = document.getElementById("scene-caption");
    if (caption) {
        const sceneText = sceneDescriptions[time]?.[weather]?.trim() || "";
        caption.textContent = sceneText;
        caption.hidden = !sceneText;
    }

    const kittyText =
        weather === "rain"
            ? kittyDescriptions.rain.trim() || kittyDescriptions.default.trim()
            : kittyDescriptions.default.trim();
    if (kittyText) {
        setKittyDescription(kittyText);
    }
}

export function drawScene(season: keyof Scenes, time: keyof Season, weather: keyof TimeOfDay = "clear") {
    if (!drawing) {
        const base = document.getElementById(
            "header-canvas",
        ) as HTMLCanvasElement;
        const ground = document.getElementById(
            "ground-canvas",
        ) as HTMLCanvasElement;
        const overlay = document.getElementById(
            "overlay-canvas",
        ) as HTMLCanvasElement;

        drawing = initCanvases({ base, ground, overlay });
    } else if (getViewportWidth() > drawing.width) {
        resizeCanvases(drawing);
    }

    currentScene = [season, time, weather];

    document.body.classList.value = season + " " + time + " " + weather;
    const c = colorsFromCanvas(drawing.canvas.base);

    let spec = scenes[season]?.[time]?.[weather];
    if (!spec) {
        spec = scenes.summer.day.clear;
    }

    console.log(season, time, weather);
    console.log(spec);

    drawSpec(drawing, c, spec);

    updateSceneDescriptions(time, weather);

    (document.getElementById(time) as HTMLInputElement).checked =
        true;

    (document.getElementById("weather-select") as HTMLInputElement).value =
        weather;
}
