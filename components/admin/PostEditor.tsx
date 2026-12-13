"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { ChevronDown } from "lucide-react";
import FormError from "@/components/FormError";
import ArticleEditor from "@/components/admin/ArticleEditor";
import ImageField from "@/components/admin/ImageField";
import { AdminHeader, LoadError, Loading } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { messageFrom, sendJson } from "@/lib/submit";
import type { AuthorRecord, BlogPostDetail, Named } from "@/lib/types";

const slugify = (title: string) =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "");

function readTime(html: string) {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return words ? `${Math.max(1, Math.round(words / 200))} min read` : "";
}

const today = () => new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

/** Writes a new post, or edits the one with the given id. */
export default function PostEditor({ id }: { id?: string }) {
  const post = useResource<BlogPostDetail>(id ? `/api/admin/blog/${id}` : null);
  const categories = useResource<Named[]>("/api/admin/categories");
  const authors = useResource<AuthorRecord[]>("/api/admin/authors");

  const needed = [categories, authors, ...(id ? [post] : [])];
  const error = needed.find((resource) => resource.error)?.error;

  return (
    <>
      <AdminHeader title={id ? "Edit post" : "New post"} />
      {error ? (
        <LoadError message={error} onRetry={() => needed.forEach((resource) => resource.reload())} />
      ) : !categories.data || !authors.data || (id && !post.data) ? (
        <Loading />
      ) : (
        <PostForm post={post.data} categories={categories.data} authors={authors.data} />
      )}
    </>
  );
}

function PostForm({ post, categories, authors }: { post?: BlogPostDetail; categories: Named[]; authors: AuthorRecord[] }) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  // A new post's address follows its title. A saved post keeps its address, so existing links don't break.
  const [slug, setSlug] = useState<string | null>(post?.slug ?? null);
  const [image, setImage] = useState(post?.image ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const missing = [categories.length === 0 && "a category", authors.length === 0 && "an author"].filter(Boolean);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = slugify(slug ?? title);
    if (!address) return setError("Enter a web address using letters and numbers.");

    setSaving(true);
    setError(null);
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const body = { ...fields, slug: address, image, content, readTime: readTime(content), date: post?.date || today() };
    try {
      if (post) await sendJson(`/api/admin/blog/${post._id}`, "PUT", body);
      else await sendJson("/api/admin/blog", "POST", body);
      toast.success(fields.status === "draft" ? "Draft saved" : post ? "Post saved" : "Post published");
      router.push("/admin/blog");
    } catch (err) {
      setError(messageFrom(err));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0 space-y-5">
        {missing.length > 0 && (
          <p className="glass p-5 text-callout">
            You need {missing.join(" and ")} before you can save a post. Add one in{" "}
            <Link href="/admin/categories" className="link">
              Categories
            </Link>{" "}
            or{" "}
            <Link href="/admin/authors" className="link">
              Authors
            </Link>
            .
          </p>
        )}
        <div>
          <label htmlFor="title" className="field-label">
            Title
          </label>
          <input
            id="title"
            name="title"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="field text-title-3!"
          />
        </div>
        <div>
          <label htmlFor="excerpt" className="field-label">
            Summary
          </label>
          <textarea
            id="excerpt"
            name="excerpt"
            required
            defaultValue={post?.excerpt}
            className="field min-h-24!"
            aria-describedby="excerpt-hint"
          />
          <p id="excerpt-hint" className="mt-1.5 text-footnote text-label-2">
            Shown on the blog page, under the title.
          </p>
        </div>
        <ArticleEditor value={content} onChange={setContent} />
      </div>

      <div className="space-y-5">
        <div>
          <label htmlFor="status" className="field-label">
            Visibility
          </label>
          <select id="status" name="status" defaultValue={post?.status ?? "published"} className="field">
            <option value="published">Published</option>
            <option value="draft">Draft, only visible here</option>
          </select>
        </div>
        <div>
          <label htmlFor="category" className="field-label">
            Category
          </label>
          <select id="category" name="category" required defaultValue={post?.category?._id ?? ""} className="field">
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="author" className="field-label">
            Author
          </label>
          <select id="author" name="author" required defaultValue={post?.author?._id ?? ""} className="field">
            <option value="" disabled>
              Choose an author
            </option>
            {authors.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <ImageField label="Cover image" value={image} onChange={setImage} previewClassName="aspect-[16/10] w-full rounded-control" />
        <div>
          <label htmlFor="slug" className="field-label">
            Web address
          </label>
          <input
            id="slug"
            required
            value={slug ?? slugify(title)}
            onChange={(event) => setSlug(event.target.value)}
            aria-describedby="slug-hint"
            className="field"
          />
          <p id="slug-hint" className="mt-1.5 break-words text-footnote text-label-2">
            /blog/{slugify(slug ?? title) || "your-post"}
          </p>
        </div>
        <details className="disclosure">
          <summary className="min-h-11 text-callout font-medium">
            Search engine text
            <ChevronDown size={18} aria-hidden="true" className="text-control" />
          </summary>
          <div className="space-y-5 pt-3">
            <div>
              <label htmlFor="seoTitle" className="field-label">
                Title in search results
              </label>
              <input id="seoTitle" name="seoTitle" defaultValue={post?.seoTitle} placeholder="Same as the title" className="field" />
            </div>
            <div>
              <label htmlFor="seoDescription" className="field-label">
                Description in search results
              </label>
              <textarea
                id="seoDescription"
                name="seoDescription"
                defaultValue={post?.seoDescription}
                placeholder="Same as the summary"
                className="field min-h-24!"
              />
            </div>
          </div>
        </details>
        <FormError message={error} />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving || missing.length > 0} className="btn btn-filled">
            {saving ? "Saving…" : "Save post"}
          </button>
          <Link href="/admin/blog" className="btn btn-gray">
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}
