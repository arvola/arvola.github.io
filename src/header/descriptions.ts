import type { Season, TimeOfDay } from "./header.ts";

/**
 * Visible caption descriptions for the header landscape (`#scene-caption`),
 * keyed by time of day and weather.
 */
export const sceneDescriptions: Record<
    keyof Season,
    Record<keyof TimeOfDay, string>
> = {
    day: {
        clear: "Sweeping green hills with a clear blue sky, a bright sun, and a few lonely clouds.",
        cloudy: "Sweeping green hills with a blue sky and a crowd of fluffy clouds.",
        overcast: "Sweeping green hills beneath a blanket of grey clouds.",
        rain: "Rain-soaked green hills beneath an oppressive dark cloud pouring rain.",
    },
    evening: {
        clear: "A setting sun peeking over dark green hills, the reddened sky turning into a deep purple.",
        cloudy: "Behind dark hills, a mass of clouds crowds out the setting sun.",
        overcast:
            "Dark hills lose their last vestige of daylight beneath a cloud-filled sky.",
        rain: "Dark hills barely visible through heavy rain, with only a hint of light fringing the horizon.",
    },
    night: {
        clear: "A majestic star-filled sky above the lightless hills, with the Milky Way splitting the sky in two.",
        cloudy: "A multitude of stars peeking through dark clouds above the black hills.",
        overcast:
            "A pitch-black sky, with only the faint outline of the hills.",
        rain: "A torrent of raindrops barely perceptible in the pitch-black sky.",
    },
};

/**
 * Accessible alt text for the floating cat (`#kitty img`).
 * `rain` is used during rainy weather when the cat is inside its rain bubble.
 */
export const kittyDescriptions = {
    default: "Hand-drawn cat floating in the weather scene",
    rain: "Hand-drawn cat floating inside a rain bubble in the weather scene",
};
