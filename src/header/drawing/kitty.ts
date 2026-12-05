
// Allow moving the kitty with pointer drag, click-to-place, or keyboard.

/**
 * Contains adjustments for the position of the kitty.
 */
export const positionAdjust = {
    offsetX: 1,
    offsetY: 1,
    x: 0,
    y: 0,
    rotation: 0,
    scale: 1,
    direction: 1,
};

const DRAG_THRESHOLD = 4;
const KEY_STEP = 10;
const KEY_STEP_SHIFT = 40;

const kitty = document.getElementById("kitty") as HTMLButtonElement | null;
const kittyImg = kitty?.querySelector("img") as HTMLImageElement | null;
const statusEl = document.getElementById("kitty-status") as HTMLSpanElement | null;

/**
 * Updates the accessible alt text on the cat image (used as the button's accessible name).
 */
export function setKittyDescription(alt: string) {
    if (kittyImg) {
        kittyImg.alt = alt;
    }
}

type SavedPosition = {
    offsetX: number;
    offsetY: number;
    x: number;
    y: number;
};

let isPlacing = false;
let priorPosition: SavedPosition | null = null;
let suppressNextClick = false;
let suppressClickTimer: number | undefined;

function announce(message: string) {
    if (!statusEl) {
        return;
    }
    statusEl.textContent = "";
    statusEl.textContent = message;
}

function getCurrentPosition(): { left: number; top: number } {
    if (
        kitty &&
        positionAdjust.offsetX === 1 &&
        positionAdjust.offsetY === 1 &&
        positionAdjust.x === 0 &&
        positionAdjust.y === 0
    ) {
        return {
            left: kitty.offsetLeft,
            top: kitty.offsetTop,
        };
    }

    return {
        left: positionAdjust.offsetX + positionAdjust.x,
        top: positionAdjust.offsetY + positionAdjust.y,
    };
}

function getInitialAnchor(): { left: number; top: number } {
    const headerCanvas = document.getElementById("header-canvas");
    if (headerCanvas) {
        const bounds = headerCanvas.getBoundingClientRect();
        return {
            left: bounds.left + 40 + window.scrollX,
            top: bounds.top + 69 + window.scrollY,
        };
    }
    return { left: 78, top: 96 };
}

function clampPosition(left: number, top: number): { left: number; top: number } {
    const rect = kitty?.getBoundingClientRect();
    const rainOverhang = document.body.classList.contains("rain") ? 38 : 0;
    const width =
        Math.max(kitty?.offsetWidth || 80, Math.ceil(rect?.width || 80)) +
        rainOverhang;
    const height =
        Math.max(kitty?.offsetHeight || 80, Math.ceil(rect?.height || 80)) +
        rainOverhang;

    const maxDocWidth = Math.max(
        document.documentElement.clientWidth,
        document.body.offsetWidth,
    );
    const maxDocHeight = Math.max(
        document.documentElement.clientHeight,
        document.body.offsetHeight,
    );

    const maxX = Math.max(0, maxDocWidth - width);
    const maxY = Math.max(0, maxDocHeight - height);

    return {
        left: Math.min(Math.max(0, left), maxX),
        top: Math.min(Math.max(0, top), maxY),
    };
}

function setPosition(left: number, top: number): { left: number; top: number } {
    const clamped = clampPosition(left, top);
    positionAdjust.offsetX = 0;
    positionAdjust.offsetY = 0;
    positionAdjust.x = clamped.left;
    positionAdjust.y = clamped.top;
    redrawSprites();
    return clamped;
}

function restorePosition(saved: SavedPosition) {
    positionAdjust.offsetX = saved.offsetX;
    positionAdjust.offsetY = saved.offsetY;
    positionAdjust.x = saved.x;
    positionAdjust.y = saved.y;
    redrawSprites();
}

function resetToAnchor() {
    if (isPlacing) {
        exitPlacingMode({ restore: false, silent: true });
    }
    const anchor = getInitialAnchor();
    const clamped = clampPosition(anchor.left, anchor.top);
    positionAdjust.offsetX = clamped.left;
    positionAdjust.offsetY = clamped.top;
    positionAdjust.x = 0;
    positionAdjust.y = 0;
    redrawSprites();
    kitty?.scrollIntoView({ block: "nearest", inline: "nearest" });
    announce("Cat returned to landscape position.");
}

function onDocumentMouseDownCapture(event: MouseEvent) {
    if (!isPlacing || !kitty) {
        return;
    }
    // Prevent native <select> dropdowns, focus shifts, and text selection when clicking to place.
    if (!kitty.contains(event.target as Node | null)) {
        event.preventDefault();
    }
}

function onDocumentClickCapture(event: MouseEvent) {
    if (!isPlacing || !kitty) {
        return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    const target = event.target as Node | null;
    if (target && kitty.contains(target)) {
        const current = getCurrentPosition();
        exitPlacingMode({ restore: false, silent: true });
        announce(`Cat placed at ${Math.round(current.left)}, ${Math.round(current.top)}.`);
        kitty.focus({ preventScroll: true });
        return;
    }

    const width = kitty.offsetWidth || 80;
    const height = kitty.offsetHeight || 80;
    const placed = setPosition(event.pageX - width / 2, event.pageY - height / 2);
    exitPlacingMode({ restore: false, silent: true });
    announce(`Cat placed at ${Math.round(placed.left)}, ${Math.round(placed.top)}.`);
    kitty.focus({ preventScroll: true });
}

function onDocumentKeyDownCapture(event: KeyboardEvent) {
    if (!isPlacing) {
        return;
    }
    if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        exitPlacingMode({ restore: true, silent: false });
        kitty?.focus({ preventScroll: true });
    }
}

function enterPlacingMode() {
    if (!kitty || isPlacing) {
        return;
    }

    isPlacing = true;
    priorPosition = {
        offsetX: positionAdjust.offsetX,
        offsetY: positionAdjust.offsetY,
        x: positionAdjust.x,
        y: positionAdjust.y,
    };

    kitty.dataset.placing = "true";
    kitty.setAttribute("aria-pressed", "true");
    document.documentElement.dataset.kittyPlacing = "true";

    document.addEventListener("mousedown", onDocumentMouseDownCapture, { capture: true });
    document.addEventListener("click", onDocumentClickCapture, { capture: true });
    document.addEventListener("keydown", onDocumentKeyDownCapture, { capture: true });

    kitty.focus({ preventScroll: true });
    announce("Cat picked up. Click or tap anywhere to place, use arrow keys to move, or press Escape to cancel.");
}

function exitPlacingMode(options: { restore: boolean; silent: boolean }) {
    if (!kitty || !isPlacing) {
        return;
    }

    isPlacing = false;
    delete kitty.dataset.placing;
    kitty.setAttribute("aria-pressed", "false");
    delete document.documentElement.dataset.kittyPlacing;

    document.removeEventListener("mousedown", onDocumentMouseDownCapture, { capture: true });
    document.removeEventListener("click", onDocumentClickCapture, { capture: true });
    document.removeEventListener("keydown", onDocumentKeyDownCapture, { capture: true });

    const saved = priorPosition;
    priorPosition = null;

    if (options.restore && saved) {
        restorePosition(saved);
        if (!options.silent) {
            announce("Move cancelled. Cat returned to previous position.");
        }
    } else if (!options.silent) {
        const current = getCurrentPosition();
        announce(`Cat placed at ${Math.round(current.left)}, ${Math.round(current.top)}.`);
    }
}

if (kitty) {
    kitty.ondragstart = () => false;

    kitty.addEventListener("pointerdown", (event: PointerEvent) => {
        if (!event.isPrimary) {
            return;
        }
        if (event.pointerType === "mouse" && event.button !== 0) {
            return;
        }

        const startClientX = event.clientX;
        const startClientY = event.clientY;
        const current = getCurrentPosition();
        const grabOffsetX = event.pageX - current.left;
        const grabOffsetY = event.pageY - current.top;
        const pointerId = event.pointerId;
        let hasDragged = false;

        function onPointerMove(moveEvent: PointerEvent) {
            if (moveEvent.pointerId !== pointerId) {
                return;
            }

            if (!hasDragged) {
                const distance = Math.hypot(
                    moveEvent.clientX - startClientX,
                    moveEvent.clientY - startClientY,
                );
                if (distance <= DRAG_THRESHOLD) {
                    return;
                }

                hasDragged = true;
                if (isPlacing) {
                    exitPlacingMode({ restore: false, silent: true });
                }
                kitty!.dataset.dragging = "true";
                try {
                    kitty!.setPointerCapture(pointerId);
                } catch {
                    // Ignore if pointer capture is unavailable (e.g. synthetic events).
                }
            }

            setPosition(
                moveEvent.pageX - grabOffsetX,
                moveEvent.pageY - grabOffsetY,
            );
        }

        function cleanup(endEvent: PointerEvent) {
            if (endEvent.pointerId !== pointerId) {
                return;
            }

            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerup", cleanup);
            window.removeEventListener("pointercancel", cleanup);

            if (hasDragged) {
                delete kitty!.dataset.dragging;
                try {
                    if (kitty!.hasPointerCapture(pointerId)) {
                        kitty!.releasePointerCapture(pointerId);
                    }
                } catch {
                    // Ignore release errors.
                }

                suppressNextClick = true;
                window.clearTimeout(suppressClickTimer);
                suppressClickTimer = window.setTimeout(() => {
                    suppressNextClick = false;
                }, 0);

                const finalPos = getCurrentPosition();
                announce(`Cat moved to ${Math.round(finalPos.left)}, ${Math.round(finalPos.top)}.`);
            }
        }

        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", cleanup);
        window.addEventListener("pointercancel", cleanup);
    });

    kitty.addEventListener("click", (event: MouseEvent) => {
        if (suppressNextClick) {
            suppressNextClick = false;
            window.clearTimeout(suppressClickTimer);
            event.preventDefault();
            return;
        }

        if (!isPlacing) {
            event.preventDefault();
            enterPlacingMode();
        }
    });

    kitty.addEventListener("keydown", (event: KeyboardEvent) => {
        const step = event.shiftKey ? KEY_STEP_SHIFT : KEY_STEP;
        let dx = 0;
        let dy = 0;

        switch (event.key) {
            case "ArrowLeft":
                dx = -step;
                break;
            case "ArrowRight":
                dx = step;
                break;
            case "ArrowUp":
                dy = -step;
                break;
            case "ArrowDown":
                dy = step;
                break;
            case "Home":
                event.preventDefault();
                resetToAnchor();
                return;
            case "Escape":
                if (isPlacing) {
                    event.preventDefault();
                    exitPlacingMode({ restore: true, silent: false });
                }
                return;
            default:
                return;
        }

        event.preventDefault();
        const current = getCurrentPosition();
        const moved = setPosition(current.left + dx, current.top + dy);
        kitty.scrollIntoView({ block: "nearest", inline: "nearest" });
        announce(`Cat moved to ${Math.round(moved.left)}, ${Math.round(moved.top)}.`);
    });

    window.addEventListener("resize", () => {
        if (
            positionAdjust.offsetX === 1 &&
            positionAdjust.offsetY === 1 &&
            positionAdjust.x === 0 &&
            positionAdjust.y === 0
        ) {
            return;
        }
        const current = getCurrentPosition();
        const clamped = clampPosition(current.left, current.top);
        if (clamped.left !== current.left || clamped.top !== current.top) {
            positionAdjust.offsetX = 0;
            positionAdjust.offsetY = 0;
            positionAdjust.x = clamped.left;
            positionAdjust.y = clamped.top;
            redrawSprites();
        }
    });
}

/**
 * Redraw all the "sprites" on top of the graphic.
 */
export function redrawSprites() {
    if (!kitty) {
        return;
    }
    kitty.style.left = positionAdjust.offsetX + positionAdjust.x + "px";
    kitty.style.top = positionAdjust.offsetY + positionAdjust.y + "px";
}