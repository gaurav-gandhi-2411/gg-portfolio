import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Marked, type Tokens } from "marked";

import { type BlogPostMeta, blogPosts } from "@/content/blog";
import { headingId } from "@/lib/case-study-anchors";
import { firstParagraph, metaDescription, readingMinutes, splitTitle } from "@/lib/blog-text";

export interface RenderedPost {
  meta: BlogPostMeta;
  /** The post's own `# ` heading, which the page renders as its <h1>. */
  title: string;
  description: string;
  readingMinutes: number;
  html: string;
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/**
 * Rendering happens only here, at build time, in a server component: marked
 * never reaches the client bundle. The source is our own reviewed Markdown,
 * so raw HTML passthrough is not a trust boundary, but the two overrides
 * below are what make the output match the site: links get the same
 * new-tab treatment as components/inline-link.tsx, and h2s get the same
 * slug ids case-study headings use, so a section can be linked to.
 */
const marked = new Marked({ gfm: true });
marked.use({
  renderer: {
    link(this: { parser: { parseInline: (t: Tokens.Generic[]) => string } }, token: Tokens.Link) {
      const text = this.parser.parseInline(token.tokens);
      const external = /^https?:\/\//.test(token.href);
      const rel = external ? ' target="_blank" rel="noreferrer"' : "";
      return `<a href="${escapeAttr(token.href)}"${rel}>${text}</a>`;
    },
    heading(
      this: { parser: { parseInline: (t: Tokens.Generic[]) => string } },
      token: Tokens.Heading
    ) {
      const inner = this.parser.parseInline(token.tokens);
      return `<h${token.depth} id="${headingId(token.text)}">${inner}</h${token.depth}>\n`;
    },
  },
});

export function getPost(slug: string): RenderedPost | undefined {
  const meta = blogPosts.find((p) => p.slug === slug);
  if (!meta) return undefined;
  const markdown = readFileSync(join(process.cwd(), "content", "blog", meta.file), "utf8");
  const { title, body } = splitTitle(markdown);
  if (title !== meta.title) {
    throw new Error(
      `content/blog/${meta.file}: heading "${title}" does not match content/blog/index.ts title "${meta.title}"`
    );
  }
  return {
    meta,
    title,
    description: metaDescription(firstParagraph(body)),
    readingMinutes: readingMinutes(body),
    html: marked.parse(body, { async: false }) as string,
  };
}

/** Newest first. */
export function allPosts(): RenderedPost[] {
  return blogPosts
    .map((p) => getPost(p.slug))
    .filter((p): p is RenderedPost => p !== undefined)
    .sort((a, b) => b.meta.date.localeCompare(a.meta.date));
}
