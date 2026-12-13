import { NextResponse } from "next/server";
import { adminRoute, objectId } from "@/lib/api";
import { deleteImage } from "@/lib/media";

type Context = { params: Promise<{ id: string }> };

export const DELETE = adminRoute(async (_request: Request, context: Context) => {
  const { id } = await context.params;
  await deleteImage(objectId(id, "Image ID"));
  return NextResponse.json({ success: true });
});
