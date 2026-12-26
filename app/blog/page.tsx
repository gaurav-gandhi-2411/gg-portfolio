import type { Metadata } from "next";
import Link from "next/link";

import { site } from "@/content/site";
import { allPosts } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog-text";

const title = "Blog · Gaurav Gandhi";
const description = "Long-form writing by Gaurav Gandhi.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog" },
  openGraph: { title, description, url: "/blog", siteName: site.name, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

/** Same frame as /research: centered heading, then one list. */
export default function BlogIndexPage() {
  const posts = allPosts();
  return (
    <main
      id="main"
      className="ambient-plane mx-auto w-full max-w-3xl flex-1 px-6 pt-12 pb-20 md:pt-16 lg:max-w-5xl"
    >
      <div className="flex flex-col items-center text-center">
        <h1 className="font-heading text-heading font-semibold tracking-tight text-foreground">
          Blog
        </h1>
      </div>

      <ul className="mx-auto mt-10 flex max-w-2xl flex-col gap-[var(--space-8)]">
        {posts.map((post) => (
          <li key={post.meta.slug} className="border-border/40 border-t pt-[var(--space-6)]">
            <p className="text-muted-foreground font-mono text-caption">
              <time dateTime={post.meta.date}>{formatPostDate(post.meta.date)}</time> ·{" "}
              {post.readingMinutes} min read
            </p>
            <h2 className="font-heading text-title mt-[var(--space-2)] font-semibold tracking-tight text-foreground">
              <Link
                href={`/blog/${post.meta.slug}`}
                className="focus-visible:outline-ring decoration-border underline-offset-4 transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-soft)] hover:underline hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
              >
                {post.title}
              </Link>
            </h2>
            <p className="text-muted-foreground mt-[var(--space-3)] text-base leading-relaxed">
              {post.description}
            </p>
          </li>
        ))}
      </ul>

      <p className="mt-12 text-center">
        <Link
          href="/"
          className="text-accent focus-visible:outline-ring -my-2.5 inline-flex min-h-11 items-center text-sm font-medium transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
        >
          ← Back to home
        </Link>
      </p>
    </main>
  );
}
