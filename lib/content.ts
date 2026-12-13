import { cache } from "react";
import { builtInPosts } from "@/lib/articles";
import { sampleProjects } from "@/lib/sampleProjects";
import { DatabaseUnavailableError, dbConnect } from "@/lib/db";
import type { BlogPostSummary, BlogPostDetail, ProjectDetail, ProjectSummary, TestimonialItem } from "@/lib/types";
import "@/models/Author";
import "@/models/Category";
import BlogPost from "@/models/BlogPost";
import Portfolio from "@/models/Portfolio";
import Testimonial from "@/models/Testimonial";

/** Older posts have no status field, so anything not explicitly a draft counts as published. */
export const PUBLISHED = { status: { $ne: "draft" } } as const;

/** `available: false` means the database is down, which a page should word differently from "nothing here yet". */
export type Loaded<T> = { available: true; data: T } | { available: false };

async function load<T>(query: () => Promise<unknown>): Promise<Loaded<T>> {
  try {
    await dbConnect();
    // Turns ObjectIds and Dates into strings so the result can be passed to client components.
    return { available: true, data: JSON.parse(JSON.stringify(await query())) as T };
  } catch (error) {
    if (!(error instanceof DatabaseUnavailableError)) console.error("[content]", error);
    return { available: false };
  }
}

const POST_FIELDS = "title slug excerpt image category date readTime author createdAt";

/** Posts from the admin and the articles that come with the site, newest first. A post replaces an article with its slug. */
export const getPosts = cache(async (): Promise<Loaded<BlogPostSummary[]>> => {
  const result = await load<BlogPostSummary[]>(() =>
    BlogPost.find(PUBLISHED)
      .select(POST_FIELDS)
      .populate("author", "name role avatar")
      .populate("category", "name")
      .lean(),
  );
  if (!result.available && builtInPosts.length === 0) return result;
  const posts = result.available ? result.data : [];
  const taken = new Set(posts.map(({ slug }) => slug));
  // The text of an article is long, and a list doesn't need it.
  const articles = builtInPosts.filter(({ slug }) => !taken.has(slug)).map((article) => ({ ...article, content: undefined }));
  const data = [...posts, ...articles].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  return { available: true, data };
});

export const getPost = cache(async (slug: string): Promise<Loaded<BlogPostDetail | null>> => {
  const result = await load<BlogPostDetail | null>(() =>
    BlogPost.findOne({ ...PUBLISHED, slug })
      .populate("author", "name role avatar")
      .populate("category", "name")
      .lean(),
  );
  if (result.available && result.data) return result;
  const article = builtInPosts.find((post) => post.slug === slug);
  return article ? { available: true, data: article } : result;
});

/** Three more articles: the ones on the same subject first, then the newest of the rest. */
export async function getRelatedPosts(post: BlogPostDetail): Promise<BlogPostSummary[]> {
  const posts = await getPosts();
  if (!posts.available) return [];
  const others = posts.data.filter((other) => other._id !== post._id);
  const sameSubject = (other: BlogPostSummary) => Boolean(post.category) && other.category?.name === post.category?.name;
  return [...others.filter(sameSubject), ...others.filter((other) => !sameSubject(other))].slice(0, 3);
}

/** Client work from the admin, followed by the sample projects that come with the site. */
export const getProjects = cache(async (): Promise<Loaded<ProjectSummary[]>> => {
  const result = await load<ProjectSummary[]>(() =>
    Portfolio.find({}).select("title description image category tags featured results").sort({ featured: -1, createdAt: -1 }).lean(),
  );
  if (!result.available && sampleProjects.length === 0) return result;
  return { available: true, data: [...(result.available ? result.data : []), ...sampleProjects] };
});

export const getProject = cache((id: string): Promise<Loaded<ProjectDetail | null>> => {
  const sample = sampleProjects.find((project) => project._id === id);
  if (sample) return Promise.resolve({ available: true, data: sample });
  if (!/^[a-f0-9]{24}$/i.test(id)) return Promise.resolve({ available: true, data: null });
  return load<ProjectDetail | null>(() => Portfolio.findById(id).lean());
});

export const getTestimonials = cache(() =>
  load<TestimonialItem[]>(() => Testimonial.find({ approved: true }).sort({ createdAt: -1 }).limit(12).lean()),
);
