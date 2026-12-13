import type { MetadataRoute } from "next";
import { getPosts, getProjects } from "@/lib/content";
import { navLinks, site } from "@/lib/site";
import { staticServices } from "@/lib/staticServices";

/** Built again every hour, so new articles and projects are listed without a new release. */
export const revalidate = 3600;

/** Every public page, for search engines. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects] = await Promise.all([getPosts(), getProjects()]);

  return [
    ...navLinks.map(({ href }) => ({ url: `${site.url}${href === "/" ? "" : href}` })),
    ...staticServices.map(({ slug }) => ({ url: `${site.url}/services/${slug}` })),
    ...(projects.available ? projects.data : []).map(({ _id }) => ({ url: `${site.url}/portfolio/${_id}` })),
    ...(posts.available ? posts.data : []).map(({ slug, createdAt }) => ({
      url: `${site.url}/blog/${encodeURIComponent(slug)}`,
      lastModified: createdAt,
    })),
  ];
}
