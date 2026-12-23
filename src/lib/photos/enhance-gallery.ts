let nextGalleryId = 0;

export function enhanceGallery(gallery: HTMLElement, label = "Photo gallery") {
    const figures = Array.from(gallery.querySelectorAll<HTMLElement>(":scope > figure"));
    const photos = figures.flatMap((figure) => {
        const image = figure.querySelector("img");
        return image ? [{ figure, image, caption: figure.querySelector("figcaption") }] : [];
    });

    // Leave the original figures readable if the block has no usable set of photos.
    if (photos.length < 2 || photos.length !== figures.length) return;

    const document = gallery.ownerDocument;
    const galleryId = `post-gallery-${++nextGalleryId}`;
    const thumbnails = document.createElement("ul");
    thumbnails.className = "gallery-thumbnails";
    // Keep list semantics in Safari when CSS removes the markers.
    thumbnails.setAttribute("role", "list");
    thumbnails.setAttribute("aria-label", "Choose a photo");

    const announcement = document.createElement("p");
    announcement.className = "gallery-status";
    announcement.setAttribute("role", "status");

    const buttons = photos.map(({ figure, image }, index) => {
        figure.id ||= `${galleryId}-photo-${index + 1}`;
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-controls", figure.id);
        const position = `Photo ${index + 1} of ${photos.length}`;
        button.setAttribute("aria-label", image.alt ? `${position}: ${image.alt}` : position);

        const thumbnail = document.createElement("img");
        if (image.srcset) {
            thumbnail.sizes = "clamp(3.5rem, 18vw, 6.375rem)";
            thumbnail.srcset = image.srcset;
        }
        thumbnail.src = image.src;
        thumbnail.alt = "";
        thumbnail.loading = "lazy";
        button.append(thumbnail);
        const item = document.createElement("li");
        item.append(button);
        thumbnails.append(item);

        button.addEventListener("click", () => selectPhoto(index, true));
        return button;
    });

    let selected = -1;

    function selectPhoto(index: number, announce = false) {
        if (index === selected) return;
        if (selected >= 0) {
            photos[selected].figure.hidden = true;
            buttons[selected].removeAttribute("aria-disabled");
        }
        selected = index;
        photos[index].figure.hidden = false;
        buttons[index].setAttribute("aria-disabled", "true");

        if (announce) {
            const caption = photos[index].caption?.textContent?.trim();
            announcement.textContent = [`Showing photo ${index + 1} of ${photos.length}.`, caption]
                .filter(Boolean)
                .join(" ");
            if (gallery.ownerDocument.activeElement === buttons[index]) {
                buttons[index].scrollIntoView({ block: "nearest", inline: "nearest" });
            }
        }
    }

    gallery.setAttribute("role", "group");
    gallery.setAttribute("aria-roledescription", "carousel");
    gallery.setAttribute("aria-label", label);
    gallery.append(thumbnails, announcement);
    photos.forEach(({ figure }) => {
        figure.hidden = true;
    });
    selectPhoto(0);
    return thumbnails;
}
