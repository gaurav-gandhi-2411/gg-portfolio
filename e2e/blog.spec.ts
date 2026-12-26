import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { blogPosts } from "../content/blog";

/**
 * A post is published verbatim from an approved Markdown file. What that
 * promise means, written down before the page was:
 *
 *   - every word of the file reaches the page, in order, and nothing else
 *     does (the HTML comments the file was stripped of in particular);
 *   - every heading in the file is a real heading, every link a real link
 *     to the same URL, opening off-site in a new tab;
 *   - the page title is the post's own title, and the description is the
 *     first paragraph cut short, never reworded.
 *
 * The verbatim check compares the article's rendered text against the
 * source with Markdown syntax mechanically removed. It is deliberately
 * independent of lib/blog.ts: it reads the file itself and strips it with
 * its own rules, so a renderer that dropped or reordered a sentence cannot
 * agree with itself here.
 */

function source(file: string): string {
  return readFileSync(join(process.cwd(), "content", "blog", file), "utf8");
}

/** Markdown → the words a reader sees. Covers only the syntax the posts use. */
function visibleWords(md: string): string {
  return md
    .replace(/^#{1,6} /gm, "")
    .replace(/^- /gm, "")
    .replace(/^---$/gm, "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/\*\*|\*|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function linkTargets(md: string): string[] {
  const inline = [...md.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((m) => m[1]);
  const bare = [...md.replace(/\[[^\]]+\]\([^)]+\)/g, "").matchAll(/https?:\/\/[^\s)]+[^\s).,]/g)].map(
    (m) => m[0]
  );
  return [...inline, ...bare];
}

async function getMeta(page: Page, name: string): Promise<string | null> {
  return page.locator(`meta[property="${name}"], meta[name="${name}"]`).first().getAttribute("content");
}

test("/blog lists every post, linking to its page", async ({ page }) => {
  await page.goto("/blog");
  await expect(page.getByRole("heading", { level: 1, name: "Blog", exact: true })).toBeVisible();
  for (const post of blogPosts) {
    const link = page.getByRole("link", { name: post.title, exact: true });
    await expect(link).toHaveAttribute("href", `/blog/${post.slug}`);
  }
});

for (const post of blogPosts) {
  test.describe(`/blog/${post.slug}`, () => {
    const md = source(post.file);
    const [titleLine, ...rest] = md.split(/\r?\n/);
    const body = rest.join("\n");

    test("renders the source file word for word, and nothing else", async ({ page }) => {
      await page.goto(`/blog/${post.slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(titleLine.replace(/^# /, ""));
      const rendered = await page.locator("[data-blog-body]").innerText();
      expect(rendered.replace(/\s+/g, " ").trim()).toBe(visibleWords(body));
      const html = await page.content();
      expect(html).not.toContain("For GG");
      expect(html).not.toContain("not part of the post");
    });

    test("every heading and link in the source is a real heading and link", async ({ page }) => {
      await page.goto(`/blog/${post.slug}`);
      const article = page.locator("[data-blog-body]");
      for (const [, heading] of body.matchAll(/^## (.+)$/gm)) {
        await expect(article.getByRole("heading", { level: 2, name: heading, exact: true })).toBeVisible();
      }
      for (const href of linkTargets(body)) {
        const anchor = article.locator(`a[href="${href}"]`).first();
        await expect(anchor, href).toHaveCount(1);
        await expect(anchor).toHaveAttribute("target", "_blank");
      }
      await expect(article.locator("strong").first()).toBeVisible();
      await expect(article.locator("li").first()).toBeVisible();
      await expect(article.locator("code").first()).toBeVisible();
    });

    test("carries its own title, description, canonical and article OG tags", async ({ page }) => {
      await page.goto(`/blog/${post.slug}`);
      // The title is the author's, so it is not cut to the case studies'
      // 60-char budget: shortening it would be rewording it.
      await expect(page).toHaveTitle(post.title);
      const firstPara = body.split(/\n\s*\n/).map((b) => b.trim()).find(Boolean) ?? "";
      const description = (await getMeta(page, "description")) ?? "";
      expect(description.length).toBeGreaterThan(80);
      expect(description.length).toBeLessThanOrEqual(155);
      expect(firstPara.startsWith(description.replace(/…$/, ""))).toBe(true);
      expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toMatch(
        new RegExp(`/blog/${post.slug}$`)
      );
      expect(await getMeta(page, "og:title")).toBe(post.title);
      expect(await getMeta(page, "og:description")).toBe(description);
      expect(await getMeta(page, "og:type")).toBe("article");
      expect(await getMeta(page, "article:published_time")).toContain(post.date);
      expect(await getMeta(page, "og:image")).toContain(`/blog/${post.slug}/opengraph-image`);
      expect(await getMeta(page, "twitter:card")).toBe("summary_large_image");
    });
  });
}

test("sitemap lists the blog index and every post", async ({ page }) => {
  const xml = await (await page.request.get("/sitemap.xml")).text();
  expect(xml).toContain("/blog</loc>");
  for (const post of blogPosts) expect(xml).toContain(`/blog/${post.slug}</loc>`);
});
