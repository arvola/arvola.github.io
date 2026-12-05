import data from "./data.json";
import {
    createIconElement,
    DEFAULT_BOOKMARK_ICON,
    isIconColor,
    resolveCategoryIcon,
    type IconColor,
} from "./icons.ts";
import { html } from "./template.ts";

export type { IconColor };

export interface Link {
    category: string;
    name: string;
    subtitle: string;
    url: string;
    logo?: string;
    icon?: string;
    iconColor?: IconColor;
}

export interface Category {
    title: string;
    links: Link[];
    icon?: string;
}

// We can just render the categories and links right away, since the script is at the bottom of the HTML.
const boxes = document.getElementById("boxes") as HTMLDivElement;
const categories = data as Category[];
for (let catIndex = 0; catIndex < categories.length; catIndex++) {
    const cat = categories[catIndex];
    const headingId = `cat-${catIndex}`;
    boxes.insertAdjacentHTML("beforeend", html`
        <section class="bookmark-card" aria-labelledby="${headingId}">
            <header class="category-heading">
                <span class="category-icon" aria-hidden="true"></span>
                <h2 id="${headingId}">${cat.title}</h2>
            </header>
            <ul class="bookmark-list"></ul>
        </section>`);
    const card = boxes.lastElementChild as HTMLElement;
    const list = card.querySelector(".bookmark-list") as HTMLUListElement;
    const iconWrap = card.querySelector(".category-icon") as HTMLSpanElement;
    const categoryIconName = resolveCategoryIcon(cat.icon);
    const categoryIcon = categoryIconName ? createIconElement(categoryIconName) : null;

    if (categoryIcon) {
        iconWrap.appendChild(categoryIcon);
    }

    for (const link of cat.links) {
        const iconColor: IconColor = isIconColor(link.iconColor)
            ? link.iconColor
            : "neutral";
        list.insertAdjacentHTML("beforeend", html`
            <li>
                <a class="bookmark-row" href="${link.url}">
                    <span class="bookmark-icon" data-icon-color="${iconColor}" aria-hidden="true"></span>
                    <span class="bookmark-copy">
                        <span class="bookmark-name">${link.name}</span>
                        <span class="bookmark-description">${link.subtitle}</span>
                    </span>
                </a>
            </li>`);

        const bookmarkIconWrap = list.lastElementChild?.querySelector(".bookmark-icon") as HTMLSpanElement | null;
        const bookmarkIcon =
            (link.icon ? createIconElement(link.icon) : null) ??
            createIconElement(DEFAULT_BOOKMARK_ICON);
        if (bookmarkIconWrap && bookmarkIcon) {
            bookmarkIconWrap.appendChild(bookmarkIcon);
        }
    }
}
