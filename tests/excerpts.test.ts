import { readFile } from "node:fs/promises";
import { markdownToHtml } from "satteri";
import { describe, expect, it } from "vitest";
import { renderMentions } from "../src/lib/piano/composition-mentions.ts";
import { marker } from "../src/lib/piano/markers.ts";
import { engrave } from "../src/lib/piano/excerpts/engrave.ts";
import { excerptFigure } from "../src/lib/piano/excerpts/figure.ts";
import {
    excerptPattern,
    excerptsIn,
    publishedExcerpt,
    readExcerpt,
    readTimings,
    secondsAt,
    writeExcerpt,
} from "../src/lib/piano/excerpts/model.ts";
import { renderExcerpts } from "../src/lib/piano/excerpts/publish.ts";

const exercise = await readFile(new URL("./fixtures/exercise.mei", import.meta.url), "utf8");
const data = {
    work: "chopin-op1",
    musicxml: "study.musicxml",
    caption: 'An "altered" note & a slur.',
    notation: { file: "test & study.mei", highlights: ["middle"] },
    audio: "a recording.mp3",
    timings: "[[0,0.2],[3,2.9],[6,5.3]]",
};

describe("musical excerpts", () => {
    it("preserves all upload references, notes, and wording through Markdown", () => {
        const pending = writeExcerpt({
            ...data,
            notation: { ...data.notation, file: "blob:https://example.org/1" },
            audio: "blob:https://example.org/2",
        });
        expect(pending).toContain('data-score="blob:https://example.org/1" data-audio="blob:https://example.org/2"');
        const block = writeExcerpt(data);
        expect(readExcerpt(block.match(excerptPattern)!)).toEqual(data);
        const html = markdownToHtml(`Here\n\n${block}\n\n\`${block}\`\n\n${block}`).html;
        const matches = [...excerptsIn(html)];
        expect(matches).toHaveLength(2);
        expect(publishedExcerpt(matches[0])).toEqual(data);
        expect(renderMentions(html).ids).toEqual(["chopin-op1"]);
        expect(renderMentions(block + marker("composition", { work: "chopin-op2" })).ids).toEqual([
            "chopin-op1",
            "chopin-op2",
        ]);
        expect(() => renderMentions(writeExcerpt({ ...data, work: "missing" }))).toThrow(/Unknown composition/);
    });

    it("keeps assets inside the post and validates companion downloads", () => {
        for (const file of ["../private.mei", "other\\private.xml", "http://test.com/score.xml", "file.txt"]) {
            expect(() => renderMentions(writeExcerpt({ ...data, notation: { ...data.notation, file } }))).toThrow(
                /post folder/,
            );
        }
        for (const audio of ["../test.wav", "malformed.mp4", "https://example.com/test.mp3"]) {
            expect(() => renderMentions(writeExcerpt({ ...data, audio }))).toThrow(/post folder/);
        }
        expect(() => renderMentions(writeExcerpt({ ...data, musicxml: "../x.xml" }))).toThrow(/post folder/);
    });

    it("engraves without recordings, escapes prose and labels the selected work", async () => {
        const html = await excerptFigure({ ...data, audio: "" }, exercise, "one-");
        expect(html).toContain('data-composition-id="chopin-op1"');
        expect(html).toMatch(/role="img" aria-label="[^"]+?, measures 1–2"/);
        expect(html).not.toContain("excerpt-title");
        expect(html).toContain("<figcaption>An &quot;altered&quot; note &amp; a slur.</figcaption>");
        expect(html).toMatch(/data-id="middle"[^>]+data-highlight/);
        expect(html).not.toMatch(/<audio|data-time=|<style|<script/);
        expect(html).toContain('class="slur"');
    });

    it("uses the score's numbering for the engraving and seeking, and keeps the range in the caption", async () => {
        const numbered = exercise
            .replace('id="first" n="1"', 'id="first" n="33"')
            .replace('id="second" n="2"', 'id="second" n="34"');
        const html = await excerptFigure(
            { ...data, work: undefined, caption: "Left hand, mm. 33–34" },
            numbered,
            "numbered-",
        );
        expect(html).not.toContain("excerpt-title");
        expect(html.match(/data-class="mNum"/g)).toHaveLength(1);
        expect(html).toContain(">33</tspan>");
        expect(html).toContain('aria-label="Seek to measure 33"');
        expect(html).toContain('aria-label="Seek to measure 34"');
        expect(html).toContain("<figcaption>Left hand, mm. 33–34</figcaption>");
        expect(html).toContain('role="group" aria-label="Musical excerpt, measures 33–34"');
    });

    it("uses distinct local glyphs in repeated scores and interpolates the recording clock", async () => {
        const first = await excerptFigure(data, exercise, "a-");
        const second = await excerptFigure(data, exercise, "b-");
        expect(first).toContain('<audio controls preload="none"');
        expect(first).toMatch(/data-id="second"[^>]+data-time="2.9"/);
        expect(first).toMatch(/data-id="middle"[^>]+data-time="1.1"/);
        const ids = Array.from((first + second).matchAll(/ id="(.+?)"/g), (m) => m[1]);
        expect(new Set(ids).size).toBe(ids.length);
        for (const [html, prefix] of [
            [first, "a-"],
            [second, "b-"],
        ]) {
            const glyphs = Array.from(html.matchAll(/<use href="#([^"]+)"/g), (m) => m[1]);
            expect(glyphs.length).toBeGreaterThan(0);
            for (const id of glyphs) {
                expect(id.startsWith(prefix)).toBe(true);
                expect(ids).toContain(id);
            }
        }
    });

    it("keeps generated note IDs stable for uncompressed MusicXML", async () => {
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
            <score-partwise version="4.0">
            <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
            <part id="P1"><measure number="1">
            <attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time>
            <clef><sign>G</sign><line>2</line></clef></attributes>
            <note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><type>whole</type></note>
            </measure></part></score-partwise>`;
        const first = await engrave(xml, "one-");
        const id = first.svg.match(/data-id="([^"]+)" data-class="note"/)?.[1];
        expect(id).toBeTruthy();
        expect((await engrave(xml, "two-", [id!])).svg).toContain("data-highlight");
    });

    it("offers both downloads without needing a description or work", async () => {
        const html = await excerptFigure({ notation: data.notation }, exercise, "excerpt-1-", {
            score: "./test.mei",
            musicxml: "./study.musicxml",
        });
        expect(html).toContain('aria-label="Musical excerpt, measures 1–2"');
        expect(html).toContain('href="./test.mei" download');
        expect(html).toContain('href="./study.musicxml" download');
        expect(html).not.toContain("excerpt-title");
    });

    it("reports the post and excerpt number for a missing score", async () => {
        await expect(renderExcerpts(writeExcerpt(data), "absent")).rejects.toThrow(/"absent", excerpt 1/);
    });
});

describe("performance timings", () => {
    it("accepts an optional versioned map, including lead-in and rubato", () => {
        expect(readTimings("")).toEqual([]);
        const map = readTimings('{"version":1,"timings":[[0,0.25],[2,2.75],[3,5]]}');
        expect(secondsAt(0, map)).toBe(0.25);
        expect(secondsAt(1, map)).toBe(1.5);
        expect(secondsAt(2.5, map)).toBe(3.875);
        expect(secondsAt(4, map)).toBeUndefined();
    });

    it("rejects invalid, negative, duplicate or reversed cues", () => {
        for (const bad of [
            "[]",
            "[[0,-1]]",
            "[[1,2]]",
            "[[0,0],[0,1]]",
            "[[0,1],[2,1]]",
            "[[0,1],[2,0]]",
            "bad JSON",
        ]) {
            expect(() => readTimings(bad)).toThrow();
        }
    });
});
