import Link from "next/link";
import Cover from "@/components/Cover";
import { postDate } from "@/lib/format";
import type { BlogPostSummary } from "@/lib/types";

export default function PostCard({ post, lead = false }: { post: BlogPostSummary; lead?: boolean }) {
  return (
    <article className={`glass glass-link h-full p-3 ${lead ? "grid gap-x-3 md:grid-cols-[1.3fr_1fr]" : "flex flex-col"}`}>
      <Cover
        src={post.image}
        priority={lead}
        className={`w-full rounded-lg ${lead ? "aspect-[16/10] md:aspect-auto md:h-full md:min-h-80" : "aspect-[3/2]"}`}
      />
      <div className={`flex flex-1 flex-col p-3 pt-5 ${lead ? "md:p-7" : ""}`}>
        {post.category?.name && <p className="meta">{post.category.name}</p>}
        <h2 className={`mt-1 ${lead ? "text-title-1" : "text-title-3"}`}>
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:rounded-tile">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className={`mb-5 mt-2.5 text-label-2 ${lead ? "line-clamp-4" : "line-clamp-3 text-callout"}`}>{post.excerpt}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-separator pt-4">
          <p className="flex flex-wrap gap-x-3 font-mono text-xs text-label-2">
            <span>{postDate(post)}</span>
            {post.author?.name && <span>{post.author.name}</span>}
          </p>
          <span aria-hidden="true" className="pill">
            Read
          </span>
        </div>
      </div>
    </article>
  );
}
