// Sveltia's string widget accepts a pattern. Require a host before any path, query or fragment.
const host = /(?:[^\s/\\?#:@[\]<>%]+|\[[\da-fA-F:.]+\])/;
const port = /(?:\d{1,4}|[0-5]\d{4}|6[0-4]\d{3}|65[0-4]\d{2}|655[0-2]\d|6553[0-5])/;
export const LINK_URL_PATTERN = new RegExp(
    String.raw`^(?:https?://${host.source}(?::${port.source})?(?:[/?#][^\s\\]*)?|\/(?!\/)[^\s\\]*)$`,
);
export const LINK_URL_MESSAGE = "Enter a complete http:// or https:// URL, or a site path like /piano/";
