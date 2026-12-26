import { ImageResponse } from "next/og";

import { blogPosts } from "@/content/blog";
import { formatPostDate } from "@/lib/blog-text";

export const alt = "Gaurav Gandhi · blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same hardcoded tokens and monogram as app/work/[slug]/opengraph-image.tsx
// (ImageResponse cannot read CSS variables), so a shared post previews as
// the same family as a shared case study.
const BG = "#0a0b0d";
const TEXT_HI = "#edeef0";
const TEXT_LO = "#9195a0";
const INDIGO = "#818cf8";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export default async function BlogOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: BG,
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <svg width="56" height="56" viewBox="0 0 64 64">
            <path
              d="M 35.37 41.96 A 15.50 15.50 0 1 1 35.37 22.04"
              fill="none"
              stroke={TEXT_HI}
              strokeWidth="4.6"
              strokeLinecap="round"
            />
            <path
              d="M 39.00 32.00 L 30.48 32.00"
              fill="none"
              stroke={TEXT_HI}
              strokeWidth="4.6"
              strokeLinecap="round"
            />
            <path
              d="M 28.63 22.04 A 15.50 15.50 0 1 1 28.63 41.96"
              fill="none"
              stroke={INDIGO}
              strokeWidth="4.6"
              strokeLinecap="round"
            />
            <path
              d="M 25.00 32.00 L 33.52 32.00"
              fill="none"
              stroke={INDIGO}
              strokeWidth="4.6"
              strokeLinecap="round"
            />
          </svg>
          <div style={{ fontSize: 26, color: TEXT_LO }}>Gaurav Gandhi · blog</div>
        </div>

        <div style={{ display: "flex", fontSize: 56, color: TEXT_HI, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.15 }}>
          {post?.title ?? "Blog"}
        </div>

        {post && (
          <div style={{ display: "flex", fontSize: 24, color: TEXT_LO }}>
            {post.author} · {formatPostDate(post.date)}
          </div>
        )}
      </div>
    ),
    { ...size }
  );
}
