import { NextResponse } from "next/server";
import { found, publicRoute } from "@/lib/api";
import { PUBLISHED } from "@/lib/content";
import BlogPost from "@/models/BlogPost";

export const GET = publicRoute(async (_request: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const match = /^[a-f0-9]{24}$/i.test(id) ? { _id: id } : { slug: id };
  const post = await BlogPost.findOne({ ...PUBLISHED, ...match })
    .populate("author", "name role avatar")
    .populate("category", "name");
  return NextResponse.json(found(post, "Post"));
});
