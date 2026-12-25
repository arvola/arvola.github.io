type Position = { left: number; top: number };

interface KittyMovement {
    current: () => Position;
    move: (left: number, top: number) => Position;
    enabled?: () => boolean;
    startDrag?: () => void;
    moved: (position: Position) => void;
}

export function enableKittyMovement(button: HTMLButtonElement, options: KittyMovement) {
    let dragged = false;
    button.ondragstart = () => false;

    button.addEventListener("pointerdown", (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        dragged = false;
        const start = options.current();
        const movable = options.enabled?.() ?? true;

        function onPointerMove(move: PointerEvent) {
            if (move.pointerId !== event.pointerId) return;
            if (!dragged) {
                if (Math.hypot(move.clientX - event.clientX, move.clientY - event.clientY) <= 4) return;
                dragged = true;
                if (!movable) return;
                options.startDrag?.();
                button.dataset.dragging = "true";
                if (button.isConnected) button.setPointerCapture(event.pointerId);
            }
            if (movable && (options.enabled?.() ?? true)) {
                options.move(start.left + move.pageX - event.pageX, start.top + move.pageY - event.pageY);
            }
        }

        function cleanup(end: PointerEvent) {
            if (end.pointerId !== event.pointerId) return;
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerup", cleanup);
            window.removeEventListener("pointercancel", cleanup);
            if (button.dataset.dragging) {
                delete button.dataset.dragging;
                options.moved(options.current());
            }
        }

        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", cleanup);
        window.addEventListener("pointercancel", cleanup);
    });

    // Touch clicks can arrive well after pointerup. A new press resets the flag.
    button.addEventListener(
        "click",
        (event) => {
            if (dragged && event.detail > 0) {
                event.preventDefault();
                event.stopImmediatePropagation();
            }
        },
        true,
    );

    button.addEventListener("keydown", (event) => {
        if (options.enabled && !options.enabled()) return;
        const step = event.shiftKey ? 40 : 10;
        const { left, top } = options.current();
        let position: Position;
        switch (event.key) {
            case "ArrowLeft":
                position = options.move(left - step, top);
                break;
            case "ArrowRight":
                position = options.move(left + step, top);
                break;
            case "ArrowUp":
                position = options.move(left, top - step);
                break;
            case "ArrowDown":
                position = options.move(left, top + step);
                break;
            default:
                return;
        }
        event.preventDefault();
        button.scrollIntoView({ block: "nearest", inline: "nearest" });
        options.moved(position);
    });
}
