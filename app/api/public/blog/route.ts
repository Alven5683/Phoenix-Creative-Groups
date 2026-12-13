import { NextResponse, type NextRequest } from "next/server";
import { publicRoute } from "@/lib/api";
import { PUBLISHED } from "@/lib/content";
import BlogPost from "@/models/BlogPost";

export const GET = publicRoute(async (request: NextRequest) => {
  const relatedTo = request.nextUrl.searchParams.get("relatedTo");
  const posts = await BlogPost.find(relatedTo ? { ...PUBLISHED, slug: { $ne: relatedTo } } : PUBLISHED)
    .populate("author", "name role avatar")
    .populate("category", "name")
    .sort({ createdAt: -1 });
  return NextResponse.json(posts);
});
