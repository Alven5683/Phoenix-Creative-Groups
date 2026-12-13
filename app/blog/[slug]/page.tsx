import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import Avatar from "@/components/Avatar";
import Contents from "@/components/Contents";
import EmptyState from "@/components/EmptyState";
import Photo from "@/components/Photo";
import PostCard from "@/components/PostCard";
import SafeHtmlContent from "@/components/SafeHtmlContent";
import { isBuiltIn } from "@/lib/articles";
import { getPost, getRelatedPosts } from "@/lib/content";
import { postDate, shareImage } from "@/lib/format";
import { outline } from "@/lib/outline";
import ShareButton from "./ShareButton";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

async function loadPost(params: PageProps["params"]) {
  const { slug } = await params;
  return getPost(decodeURIComponent(slug));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const result = await loadPost(params);
  if (!result.available || !result.data) return { title: "Blog" };
  const post = result.data;
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const image = post.seoImage || post.image;
  return { title, description, openGraph: { type: "article", title, description, ...shareImage(image) } };
}

export default async function BlogPostPage({ params }: PageProps) {
  const result = await loadPost(params);

  if (!result.available) {
    return (
      <div className="page py-20">
        <EmptyState title="This article can’t be loaded right now" text="Try again in a minute.">
          <Link href="/blog" className="btn btn-gray">
            All articles
          </Link>
        </EmptyState>
      </div>
    );
  }
  const post = result.data;
  if (!post) notFound();
  const related = await getRelatedPosts(post);
  const { html, sections } = outline(post.content ?? "");
  const hasContents = sections.length > 1;

  return (
    <>
      <article className="page pb-10 pt-4 sm:pt-6">
        <Link href="/blog" className="link inline-flex min-h-11 items-center gap-1 text-callout">
          <ChevronLeft size={16} aria-hidden="true" />
          All articles
        </Link>
        <header className={`glass mt-2 p-3 ${post.image ? "grid gap-3 lg:grid-cols-2" : ""}`}>
          <div className="flex flex-col p-4 sm:p-8">
            <h1 className="text-title-1 sm:text-[2.75rem] sm:leading-[1.08]">{post.title}</h1>
            {post.excerpt && <p className="mt-5 max-w-[40rem] text-lead text-label-2">{post.excerpt}</p>}
            <div className="mt-auto pt-8">
              <div className="flex items-center justify-between gap-4 border-t border-separator pt-5">
                <div className="flex items-center gap-3 text-callout">
                  {post.author?.name && <Avatar src={post.author.avatar} name={post.author.name} />}
                  <div>
                    {post.author?.name && <p className="font-semibold">{post.author.name}</p>}
                    <p className="flex flex-wrap gap-x-3 font-mono text-xs text-label-2">
                      <span>{postDate(post)}</span>
                      {post.readTime && <span>{post.readTime}</span>}
                    </p>
                  </div>
                </div>
                <ShareButton title={post.title} />
              </div>
            </div>
          </div>
          {post.image && <Photo src={post.image} alt="" priority className="aspect-[16/10] h-full w-full rounded-lg lg:aspect-[5/4]" />}
        </header>

        {post.content && (
          <div
            className={`mt-8 lg:mt-14 ${hasContents ? "lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14" : "mx-auto max-w-[50rem]"}`}
          >
            {hasContents && <Contents sections={sections} />}
            {isBuiltIn(post) ? (
              // Written in the code, so it can be sent with the page for search engines to read.
              <div className="article article-wide" dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <SafeHtmlContent html={html} className="article article-wide" />
            )}
          </div>
        )}
      </article>

      {related.length > 0 && (
        <aside aria-labelledby="related-title" className="section">
          <div className="page">
            <h2 id="related-title" className="text-title-2">
              Keep reading
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {related.map((item) => (
                <li key={item._id} className="sm:max-md:nth-3:hidden">
                  <PostCard post={item} />
                </li>
              ))}
            </ul>
          </div>
        </aside>
      )}
    </>
  );
}
