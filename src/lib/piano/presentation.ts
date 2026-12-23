import { getBlog } from "../blogs/registry.ts";
import { blogUrl } from "../blogs/routes.ts";
import type { IconName } from "../icons.ts";
import { normalizeTags, statuses, type Composition } from "./repertoire.ts";

export const progressDisplay = {
    listed: { label: "Catalogue only", icon: null },
    working: { label: "Working on", icon: "progress-50-line" },
    learned: { label: "Learned", icon: "check-line" },
} as const satisfies Record<Composition["status"], { label: string; icon: IconName | null }>;

export const progressOptions = statuses.map((value) => ({ value, label: progressDisplay[value].label }));

export function compositionName(work: Composition) {
    return [work.title, work.catalogue].filter(Boolean).join(", ");
}

export function compositionUrl(id: string) {
    return blogUrl(getBlog("piano"), "repertoire") + "#" + id;
}

export function compositionIds(selected: readonly string[], inline: readonly string[]) {
    return [...new Set([...selected, ...inline])];
}

// The preview may receive incomplete works while fields are being edited.
export function presentComposition(work: Partial<Composition>) {
    const status = work.status ?? "listed";
    const progress = progressDisplay[status];
    return {
        title: work.title?.trim() || "Untitled composition",
        catalogue: work.catalogue?.trim(),
        status,
        tags: normalizeTags(work.tags),
        badge: progress?.icon ? progress : undefined,
    };
}
