/** Formats a post date for display, e.g. "5 December 2026". Front-matter dates are UTC. */
export function formatPostDate(date: Date, month: "long" | "short" = "long"): string {
    return date.toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: "UTC" });
}
