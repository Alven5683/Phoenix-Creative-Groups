import { NextResponse } from "next/server";
import { adminRoute, found, objectId, readJson } from "@/lib/api";
import BlogPost from "@/models/BlogPost";

type Context = { params: Promise<{ id: string }> };

export const GET = adminRoute(async (_request: Request, context: Context) => {
  const { id } = await context.params;
  const post = await BlogPost.findById(objectId(id, "Post ID")).populate("author", "name").populate("category", "name");
  return NextResponse.json(found(post, "Post"));
});

export const PUT = adminRoute(async (request: Request, context: Context) => {
  const { id } = await context.params;
  const { _id, ...changes } = await readJson(request);
  void _id;
  const post = await BlogPost.findByIdAndUpdate(
    objectId(id, "Post ID"),
    { $set: { ...changes, updatedAt: new Date() } },
    { returnDocument: "after", runValidators: true },
  );
  return NextResponse.json(found(post, "Post"));
});

export const DELETE = adminRoute(async (_request: Request, context: Context) => {
  const { id } = await context.params;
  found(await BlogPost.findByIdAndDelete(objectId(id, "Post ID")), "Post");
  return NextResponse.json({ success: true });
});
