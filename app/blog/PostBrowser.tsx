"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import PostCard from "@/components/PostCard";
import type { BlogPostSummary } from "@/lib/types";

export default function PostBrowser({ posts }: { posts: BlogPostSummary[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const categories = [...new Set(posts.flatMap((post) => post.category?.name ?? []))].sort();
  const needle = query.trim().toLowerCase();
  const matches = posts.filter(
    (post) =>
      (category === null || post.category?.name === category) &&
      (needle === "" || `${post.title} ${post.excerpt ?? ""}`.toLowerCase().includes(needle)),
  );
  const browsing = needle === "" && category === null;

  return (
    <>
      <div className="mb-5 mt-2 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-label-2" />
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="field min-h-10! rounded-full! py-2! pl-10! text-callout! max-sm:min-h-12! max-sm:text-base!"
          />
        </div>
        {categories.length > 1 && (
          <div role="group" aria-label="Category" className="segmented max-w-full overflow-x-auto">
            <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)}>
              All
            </button>
            {categories.map((name) => (
              <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      <p role="status" className="sr-only">
        {matches.length === 1 ? "1 article" : `${matches.length} articles`}
      </p>

      {matches.length === 0 ? (
        <EmptyState title="No matching articles" text="Try a different word, or clear the search to see everything.">
          <button
            type="button"
            className="btn btn-gray"
            onClick={() => {
              setQuery("");
              setCategory(null);
            }}
          >
            Show all articles
          </button>
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((post, index) => {
            const lead = browsing && index === 0;
            return (
              <li key={post._id} className={lead ? "sm:col-span-2 lg:col-span-3" : ""}>
                <PostCard post={post} lead={lead} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
