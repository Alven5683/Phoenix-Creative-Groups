import { NextResponse } from "next/server";
import { adminRoute, found, readJson } from "@/lib/api";
import Service from "@/models/Service";

type Context = { params: Promise<{ slug: string }> };

const EDITABLE = ["title", "description", "content", "image"] as const;

export const GET = adminRoute(async (_request: Request, context: Context) => {
  const { slug } = await context.params;
  return NextResponse.json(found(await Service.findOne({ slug }), "Service"));
});

export const PUT = adminRoute(async (request: Request, context: Context) => {
  const { slug } = await context.params;
  const body = await readJson(request);

  const changes: Record<string, unknown> = {};
  for (const key of EDITABLE) if (body[key] !== undefined) changes[key] = body[key];
  // SEO fields live under seoMeta in the schema; top-level seoTitle was silently dropped before.
  if (body.seoTitle !== undefined) changes["seoMeta.title"] = body.seoTitle;
  if (body.seoDescription !== undefined) changes["seoMeta.description"] = body.seoDescription;

  const service = await Service.findOneAndUpdate(
    { slug },
    { $set: changes },
    { returnDocument: "after", runValidators: true },
  );
  return NextResponse.json(found(service, "Service"));
});
