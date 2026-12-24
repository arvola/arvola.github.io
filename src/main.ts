import "./styles/home.css";
import { drawScene, redrawIfNeeded, type Scenes, type Season, type TimeOfDay } from "./header/header.ts";

window.addEventListener("load", () => {
    // Determine current season based on user's locale
    const getCurrentSeason = (): keyof Scenes => {
        const month = new Date().getMonth(); // 0-11, 0 is January and 11 is December
        let season: keyof Scenes;

        if (month >= 2 && month <= 4) {
            season = "spring";
        } else if (month >= 5 && month <= 7) {
            season = "summer";
        } else if (month >= 8 && month <= 10) {
            season = "autumn";
        } else {
            season = "winter";
        }

        return season;
    };

    const season = getCurrentSeason();
    const weather = document.querySelector<HTMLSelectElement>("#weather-select")!;

    function updateScene() {
        const time = document.documentElement.dataset.time as keyof Season;
        drawScene(season, time, weather.value as keyof TimeOfDay);
    }

    function restoreWeather() {
        try {
            const stored = localStorage.getItem("arvola-weather");
            if (stored && Array.from(weather.options).some((option) => option.value === stored)) {
                weather.value = stored;
            }
        } catch {
            // Keep the current weather when storage is unavailable.
        }
    }

    document.getElementById("time-select")?.addEventListener("change", updateScene);
    window.addEventListener("arvola-time-change", updateScene);
    weather.addEventListener("change", () => {
        try {
            localStorage.setItem("arvola-weather", weather.value);
        } catch {
            // Weather selection still works when storage is unavailable.
        }
        updateScene();
    });
    window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
            restoreWeather();
            updateScene();
        }
    });

    restoreWeather();
    updateScene();

    let resizeTimer: number | undefined;
    window.addEventListener("resize", () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
            redrawIfNeeded();
        }, 100);
    });
});
