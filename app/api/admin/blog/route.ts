import { NextResponse } from "next/server";
import { adminRoute, objectId, readJson } from "@/lib/api";
import BlogPost from "@/models/BlogPost";

export const GET = adminRoute(async () => {
  const posts = await BlogPost.find({})
    .populate("author", "name role avatar")
    .populate("category", "name")
    .sort({ createdAt: -1 });
  return NextResponse.json(posts);
});

export const POST = adminRoute(async (request: Request) => {
  const body = await readJson(request);
  objectId(body.author, "Author");
  objectId(body.category, "Category");
  return NextResponse.json(await BlogPost.create(body), { status: 201 });
});
