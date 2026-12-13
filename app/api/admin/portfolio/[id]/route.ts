import { NextResponse } from "next/server";
import { adminRoute, found, objectId, readJson } from "@/lib/api";
import Portfolio from "@/models/Portfolio";

type Context = { params: Promise<{ id: string }> };

export const GET = adminRoute(async (_request: Request, context: Context) => {
  const { id } = await context.params;
  return NextResponse.json(found(await Portfolio.findById(objectId(id, "Project ID")), "Project"));
});

export const PUT = adminRoute(async (request: Request, context: Context) => {
  const { id } = await context.params;
  const { _id, ...changes } = await readJson(request);
  void _id;
  const project = await Portfolio.findByIdAndUpdate(
    objectId(id, "Project ID"),
    { $set: changes },
    { returnDocument: "after", runValidators: true },
  );
  return NextResponse.json(found(project, "Project"));
});

export const DELETE = adminRoute(async (_request: Request, context: Context) => {
  const { id } = await context.params;
  found(await Portfolio.findByIdAndDelete(objectId(id, "Project ID")), "Project");
  return NextResponse.json({ success: true });
});
