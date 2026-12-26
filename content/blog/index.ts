/**
 * Long-form writing. One entry per post; the post text itself lives next to
 * this file as Markdown and is rendered verbatim by lib/blog.ts.
 *
 * The Markdown file is the source of truth for the words. It is a copy of an
 * approved draft with nothing but HTML comments removed, so nothing here
 * restates the post's text: the page title is checked against the file's own
 * `# ` heading at build time, and the meta description is cut from the file's
 * first paragraph rather than written separately. Two copies of the same
 * sentence is two places to drift.
 */
export interface BlogPostMeta {
  slug: string;
  /** Must equal the Markdown file's `# ` heading; lib/blog.ts throws if not. */
  title: string;
  author: string;
  /**
   * ISO date (YYYY-MM-DD) shown on the page, in the sitemap and in og
   * article:published_time. Set to the day the post goes live.
   */
  date: string;
  /** File name under content/blog/. */
  file: string;
}

export const blogPosts: BlogPostMeta[] = [
  {
    slug: "did-it-work",
    title:
      "Can you tell whether your Claude Code change worked? I tried to measure it, twice",
    author: "Gaurav Gandhi",
    // Preview value. Reset to the actual publish day in the commit that publishes it.
    date: "2026-12-27",
    file: "did-it-work.md",
  },
];
