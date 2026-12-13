import type { Metadata } from "next";
import EmptyState from "@/components/EmptyState";
import PageIntro from "@/components/PageIntro";
import RetryButton from "@/components/RetryButton";
import { getPosts } from "@/lib/content";
import PostBrowser from "./PostBrowser";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on design, development, and growth from the Phoenix Creative Group team.",
};

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <>
      <PageIntro title="Blog" lead="Notes on design, development, and growth from our team." />
      <div className="page pb-10">
        {!posts.available ? (
          <EmptyState title="Articles can’t be loaded right now" text="Try again in a minute.">
            <RetryButton />
          </EmptyState>
        ) : posts.data.length === 0 ? (
          <EmptyState title="The first article is on its way" text="We haven’t published anything yet. Check back soon." />
        ) : (
          <PostBrowser posts={posts.data} />
        )}
      </div>
    </>
  );
}
