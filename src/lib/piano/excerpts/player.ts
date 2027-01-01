function clock(seconds: number) {
    return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}

export function enhanceExcerpt(figure: HTMLElement) {
    const audio = figure.querySelector("audio");
    if (audio?.controls) attachPlayer(figure, audio);
}

function attachPlayer(figure: HTMLElement, audio: HTMLAudioElement) {
    const controls = figure.ownerDocument.createElement("div");
    controls.className = "excerpt-player";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", audio.getAttribute("aria-label") ?? "Recording");
    controls.innerHTML = `
        <button type="button" class="excerpt-play" aria-label="Play">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2 18 10 5 18Z"/><path d="M4 3h4v14H4zm8 0h4v14h-4z"/></svg>
        </button>
        <input type="range" aria-label="Recording position" min="0" max="0" step="0.01" value="0" disabled>
        <span>0:00</span>
        <button type="button" aria-label="Replay" title="Replay">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 1 1 6l5 5V7h5a5 5 0 0 1 0 10H7v2h4a7 7 0 0 0 0-14H6Z"/></svg>
        </button>
        <button type="button" aria-label="Loop" title="Loop" aria-pressed="false">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 1v3H6a5 5 0 0 0-5 5v2h2V9a3 3 0 0 1 3-3h7v3l5-4Zm-6 18v-3h7a5 5 0 0 0 5-5V9h-2v2a3 3 0 0 1-3 3H7v-3l-5 4Z"/></svg>
        </button>`;
    const [play, replay, loop] = controls.querySelectorAll("button");
    const seek = controls.querySelector("input")!;
    const time = controls.querySelector("span")!;
    const measures = Array.from(figure.querySelectorAll<SVGGElement>(".measure[data-time]"));
    // Chord tones and simultaneous voices share an onset, even across staves.
    const notes = new Map<number, SVGGElement[]>();
    for (const note of figure.querySelectorAll<SVGGElement>(".note[data-time]")) {
        const onset = Number(note.dataset.time);
        const chord = notes.get(onset) ?? [];
        chord.push(note);
        notes.set(onset, chord);
    }
    const onsets = [...notes.keys()].sort((a, b) => a - b);
    let frame = 0;
    let current: SVGGElement[] = [];

    function follow() {
        const now = audio.ended ? -1 : audio.currentTime;
        const measure = measures.findLast((group) => Number(group.dataset.time) <= now);
        const onset = onsets.findLast((time) => time <= now);
        const active = notes.get(onset ?? -1) ?? [];
        const next = measure ? [measure, ...active] : active;
        for (const group of current) if (!next.includes(group)) group.classList.remove("is-current");
        for (const group of next) if (!current.includes(group)) group.classList.add("is-current");
        current = next;
    }

    function tick() {
        follow();
        if (!audio.paused && !audio.ended) frame = requestAnimationFrame(tick);
    }

    function refresh() {
        const now = audio.currentTime;
        seek.valueAsNumber = now;
        seek.setAttribute("aria-valuetext", clock(now));
        time.textContent = clock(now) + (seek.disabled ? "" : " / " + clock(audio.duration));
        follow();
    }

    function updateButton() {
        play.setAttribute("aria-label", audio.paused ? "Play" : "Pause");
    }

    function start() {
        void audio.play().catch((error) => {
            if (error.name !== "AbortError") fallback();
        });
    }

    function fallback() {
        audio.controls = true;
        controls.replaceChildren("Recording unavailable.");
        updateButton();
    }

    play.onclick = () => (audio.paused ? start() : audio.pause());
    replay.onclick = () => {
        audio.currentTime = 0;
        start();
    };
    loop.onclick = () => {
        audio.loop = !audio.loop;
        loop.setAttribute("aria-pressed", String(audio.loop));
    };
    seek.oninput = () => {
        audio.currentTime = seek.valueAsNumber;
        refresh();
    };
    audio.onplay = () => {
        for (const other of audio.ownerDocument.querySelectorAll<HTMLAudioElement>(".piano-excerpt audio")) {
            if (other !== audio) other.pause();
        }
        updateButton();
    };
    audio.onplaying = () => {
        cancelAnimationFrame(frame);
        if (measures.length || notes.size) tick();
    };
    audio.onpause = () => {
        cancelAnimationFrame(frame);
        updateButton();
    };
    audio.onended = audio.onseeked = audio.ontimeupdate = refresh;
    audio.ondurationchange = () => {
        if (!Number.isFinite(audio.duration)) return;
        seek.max = String(audio.duration);
        seek.disabled = false;
        refresh();
    };
    audio.onerror = fallback;
    for (const group of measures) {
        group.setAttribute("role", "button");
        group.setAttribute("tabindex", "0");
        const jump = () => {
            audio.currentTime = Number(group.dataset.time);
            start();
        };
        group.onclick = jump;
        group.onkeydown = (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                jump();
            }
        };
    }
    audio.controls = false;
    audio.after(controls);
}
