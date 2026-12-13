"use client";

import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import Photo from "@/components/Photo";
import { AdminHeader, LoadedList } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { postDate } from "@/lib/format";
import { messageFrom, sendJson } from "@/lib/submit";
import type { BlogPostSummary } from "@/lib/types";

export default function AdminBlogPage() {
  const posts = useResource<BlogPostSummary[]>("/api/admin/blog");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  async function remove(post: BlogPostSummary) {
    if (!window.confirm(`Delete "${post.title}"? This can't be undone.`)) return;
    try {
      await sendJson(`/api/admin/blog/${post._id}`, "DELETE");
      posts.update((list) => list.filter((other) => other._id !== post._id));
      toast.success("Post deleted");
    } catch (error) {
      toast.error(messageFrom(error));
    }
  }

  const newPost = (
    <Link href="/admin/blog/create" className="btn btn-filled">
      New post
    </Link>
  );

  return (
    <>
      <AdminHeader title="Blog">{Boolean(posts.data?.length) && newPost}</AdminHeader>
      <LoadedList
        resource={posts}
        empty={{ title: "No posts yet", text: "Posts you write here appear on the public blog.", action: newPost }}
      >
        {(items) => {
          const categories = [...new Set(items.flatMap((post) => post.category?.name ?? []))].sort();
          const query = search.trim().toLowerCase();
          const visible = items.filter(
            (post) =>
              (!category || post.category?.name === category) &&
              (!query || `${post.title} ${post.excerpt ?? ""}`.toLowerCase().includes(query)),
          );
          return (
            <>
              <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_14rem]">
                <input
                  type="search"
                  aria-label="Search posts"
                  placeholder="Search posts"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="field"
                />
                <select
                  aria-label="Category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="field"
                >
                  <option value="">All categories</option>
                  {categories.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </div>
              {visible.length === 0 ? (
                <p className="text-label-2">No posts match. Try another word or category.</p>
              ) : (
                <ul className="group-list">
                  {visible.map((post) => (
                    <li key={post._id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3.5">
                      <Photo src={post.image} alt="" className="aspect-[4/3] w-16 shrink-0 rounded-control" />
                      <div className="min-w-48 flex-1">
                        <p className="font-medium">{post.title}</p>
                        <p className="text-callout text-label-2">
                          {[post.status === "draft" && "Draft", post.category?.name, post.author?.name, postDate(post)]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/admin/blog/edit/${post._id}`} className="btn btn-gray btn-small" aria-label={`Edit ${post.title}`}>
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger btn-small"
                          aria-label={`Delete ${post.title}`}
                          onClick={() => remove(post)}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          );
        }}
      </LoadedList>
    </>
  );
}
