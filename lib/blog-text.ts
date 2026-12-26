/**
 * Pure text helpers for blog posts, kept free of `server-only`/fs so they can
 * be unit-tested with node's test runner (lib/blog-text.test.ts).
 */

const WORDS_PER_MINUTE = 225; // same rate as lib/reading-time.ts uses for case studies

/**
 * Splits a post's leading `# Title` line from its body. The page renders the
 * title as its own <h1> (with the byline under it), so the heading is taken
 * out of the Markdown rather than rendered twice. Throws if the file does not
 * start with one: a post without its heading is a broken copy, not a style.
 */
export function splitTitle(markdown: string): { title: string; body: string } {
  const match = /^# (.+)\r?\n/.exec(markdown);
  if (!match) throw new Error("blog post must start with a '# ' title line");
  return { title: match[1].trim(), body: markdown.slice(match[0].length) };
}

/** The first prose paragraph: the first blank-line-separated block that is not a heading. */
export function firstParagraph(body: string): string {
  const block = body
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.trim())
    .find((b) => b.length > 0 && !b.startsWith("#"));
  if (!block) throw new Error("blog post has no paragraph");
  return block.replace(/\s*\r?\n\s*/g, " ");
}

/**
 * Trims a paragraph to a meta description without rewording it: whole
 * sentences while they fit, otherwise the first sentence cut at a word
 * boundary with an ellipsis. Inline Markdown markers are stripped first so
 * the description carries the words, not `**` or link syntax.
 */
export function metaDescription(paragraph: string, maxLen = 155): string {
  const plain = paragraph
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/(\*\*|__|\*|_|`)/g, "");
  if (plain.length <= maxLen) return plain;
  // A sentence ends at . ! or ? followed by whitespace. Dots inside a token
  // ("CLAUDE.md", "0.87") are not boundaries; treating them as candidates is
  // how an earlier version silently dropped the whole first sentence.
  let cutAt = -1;
  for (const m of plain.matchAll(/[.!?](?=\s)/g)) {
    const end = (m.index ?? 0) + 1;
    if (end > maxLen) break;
    cutAt = end;
  }
  if (cutAt > 0) return plain.slice(0, cutAt);
  const cut = plain.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, "")}…`;
}

export function readingMinutes(body: string): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** "2026-12-27" → "27 December 2026", fixed to UTC so the build machine's zone cannot shift the day. */
export function formatPostDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
