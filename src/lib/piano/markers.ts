export type MarkerKind = "citation" | "note" | "composition" | "explainer";

const version = "v1";
const closingTag = "</span>";

function opening(kind: string, payload: string) {
    return `<span data-piano-${kind}="${version}:${payload}">`;
}

// Encoded JSON keeps a marker on one line even when rich text contains quotes or newlines.
export function encodePayload(value: object) {
    return encodeURIComponent(JSON.stringify(value));
}

export function decodePayload(payload: string): Record<string, unknown> {
    const value = JSON.parse(decodeURIComponent(payload));
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new Error("Expected a piano marker object.");
    }
    return value;
}

export function marker(kind: MarkerKind, value: object) {
    return opening(kind, encodePayload(value)) + closingTag;
}

// Only the payload is captured. Sveltia passes that capture to fromBlock.
function patternSource(kinds: readonly MarkerKind[]) {
    return opening(`(?:${kinds.join("|")})`, '([^"<>]+)') + closingTag;
}

export function editorMarker(kind: MarkerKind) {
    return {
        pattern: new RegExp(patternSource([kind])),
        fromBlock: ([, payload]: RegExpMatchArray) => decodePayload(payload),
        toBlock: (value: object) => marker(kind, value),
    };
}

// Process rendered HTML so examples escaped by Markdown remain literal.
export function replaceMarkers(
    html: string,
    kinds: readonly MarkerKind[],
    render: (payload: string, offset: number) => string,
) {
    return html.replace(new RegExp(patternSource(kinds), "g"), (_, payload, offset) => render(payload, offset));
}

// Markdown splits an inline span into two raw nodes. Preserve only an exact, adjacent pair.
const citationPattern = new RegExp(`^${patternSource(["citation"])}$`);
export function isCitationPair(start: string, end: string) {
    return end === closingTag && citationPattern.test(start + end);
}
