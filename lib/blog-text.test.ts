import assert from "node:assert/strict";
import { test } from "node:test";

import { firstParagraph, formatPostDate, metaDescription, splitTitle } from "./blog-text.ts";

test("splitTitle takes the leading heading and leaves the rest byte-identical", () => {
  const md = "# A title\n\nFirst para.\n\n## Section\n";
  const { title, body } = splitTitle(md);
  assert.equal(title, "A title");
  assert.equal(body, "\nFirst para.\n\n## Section\n");
});

test("splitTitle refuses a file without a title line", () => {
  assert.throws(() => splitTitle("No heading here\n"));
  assert.throws(() => splitTitle("## Only an h2\n"));
});

test("firstParagraph skips headings and blank lines", () => {
  assert.equal(firstParagraph("\n## Head\n\nThe one.\n\nThe other."), "The one.");
});

test("metaDescription returns short text unchanged", () => {
  assert.equal(metaDescription("Short and complete."), "Short and complete.");
});

test("metaDescription keeps whole sentences that fit and never rewords", () => {
  const first = `${"a".repeat(100)} one.`;
  const second = ` ${"b".repeat(80)} two.`;
  const out = metaDescription(first + second, 155);
  assert.equal(out, first);
  assert.ok((first + second).startsWith(out));
});

test("metaDescription does not treat a dot inside a token as a sentence end", () => {
  const para = `A new rule in CLAUDE.md, version 0.87, ${"x ".repeat(50)}done. ${"y".repeat(80)} more.`;
  const out = metaDescription(para, 155);
  assert.ok(para.startsWith(out), out);
  assert.ok(out.startsWith("A new rule in CLAUDE.md"), out);
});

test("metaDescription word-cuts with an ellipsis when the first sentence is too long", () => {
  const long = `${"word ".repeat(60)}end.`;
  const out = metaDescription(long, 155);
  assert.ok(out.length <= 155, `length ${out.length}`);
  assert.ok(out.endsWith("…"));
  assert.ok(long.startsWith(out.slice(0, -1)));
});

test("metaDescription strips inline Markdown markers", () => {
  assert.equal(metaDescription("I build [tool](https://x.y), **bold** and `code`."), "I build tool, bold and code.");
});

test("formatPostDate is pinned to UTC", () => {
  assert.equal(formatPostDate("2026-12-27"), "27 December 2026");
  assert.equal(formatPostDate("2027-01-01"), "1 January 2027");
});
