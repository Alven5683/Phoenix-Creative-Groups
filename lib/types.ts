export type Named = { _id: string; name: string };

export type PostAuthor = Named & { role?: string; avatar?: string };

export type BlogPostSummary = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  image?: string;
  category?: Named | null;
  author?: PostAuthor | null;
  date?: string;
  readTime?: string;
  createdAt?: string;
  status?: "draft" | "published";
};

export type BlogPostDetail = BlogPostSummary & {
  content?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoImage?: string;
};

export type ProjectSummary = {
  _id: string;
  title: string;
  description?: string;
  image?: string;
  category?: string;
  tags?: string[];
  featured?: boolean;
  results?: { stat?: string; description?: string }[];
  /** An example we designed ourselves, not work for a client. */
  sample?: boolean;
};

export type ProjectDetail = ProjectSummary & {
  /** What something like a sample project would cost. */
  estimate?: string;
  content?: string;
  projectUrl?: string;
  startDate?: string;
  endDate?: string;
  author?: { name?: string; avatar?: string; role?: string; contactLinks?: { type?: string; url?: string }[] };
  faqs?: { question?: string; answer?: string }[];
  testimonials?: { name?: string; role?: string; text?: string; rating?: number }[];
  relatedProjects?: { id?: string; title?: string; image?: string; category?: string; shortDescription?: string }[];
  challenge?: string;
  solution?: string;
  gallery?: string[];
};

export type TestimonialItem = {
  _id: string;
  name: string;
  role: string;
  quote: string;
  image?: string;
  rating: number;
};

export type AuthorRecord = {
  _id: string;
  name: string;
  role: string;
  avatar: string;
  facebook: string;
  linkedin: string;
};
