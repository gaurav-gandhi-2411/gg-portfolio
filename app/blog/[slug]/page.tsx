import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { blogPosts } from "@/content/blog";
import { site } from "@/content/site";
import { getPost } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog-text";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const { title, description } = post;
  const path = `/blog/${slug}`;
  return {
    title,
    description,
    authors: [{ name: post.meta.author, url: site.url }],
    alternates: { canonical: path },
    // Same reason as app/work/[slug]/page.tsx: Next replaces, rather than
    // merges, the root layout's openGraph/twitter objects per segment, so
    // every field has to be restated here or it is dropped.
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      type: "article",
      publishedTime: post.meta.date,
      authors: [post.meta.author],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/**
 * A post page: the case-study page's frame (same <main> width, padding and
 * ambient plane, same centered header), with the article column at the case
 * study's reading width (max-w-2xl) and its body type. The Markdown is
 * rendered at build time by lib/blog.ts; app/blog.css styles the elements it
 * emits using the site's tokens only.
 */
export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <main
      id="main"
      className="ambient-plane mx-auto w-full max-w-3xl flex-1 px-[var(--space-6)] pt-[var(--space-12)] pb-[var(--space-20)] md:pt-[var(--space-16)] lg:max-w-5xl"
    >
      <div aria-hidden="true" className="reading-progress" />

      <article className="mx-auto min-w-0 max-w-2xl">
        <header className="flex flex-col items-center text-center">
          <p className="text-muted-foreground font-mono text-caption tracking-eyebrow uppercase">
            <Link
              href="/blog"
              className="focus-visible:outline-ring -my-2.5 inline-flex min-h-11 items-center transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-soft)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
            >
              ← All posts
            </Link>
          </p>
          <h1 className="font-heading text-heading mt-[var(--space-4)] font-semibold tracking-tight text-balance text-foreground">
            {post.title}
          </h1>
          <p className="text-muted-foreground mt-[var(--space-4)] font-mono text-caption">
            {post.meta.author} ·{" "}
            <time dateTime={post.meta.date}>{formatPostDate(post.meta.date)}</time> ·{" "}
            {post.readingMinutes} min read
          </p>
        </header>

        <div
          data-blog-body
          className="blog-prose mt-[var(--space-10)]"
          // Our own reviewed Markdown, rendered at build time (lib/blog.ts).
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
      </article>
    </main>
  );
}
