import { NextResponse } from "next/server";
import { ApiError, adminRoute } from "@/lib/api";
import { listImages, saveImage } from "@/lib/media";
import { MAX_UPLOAD_BYTES, TOO_LARGE_MESSAGE } from "@/lib/uploads";

export const GET = adminRoute(async () => {
  return NextResponse.json(await listImages());
});

export const POST = adminRoute(async (request: Request) => {
  const file = (await request.formData()).get("file");
  if (!(file instanceof File) || file.size === 0) throw new ApiError(400, "Choose an image to upload.");
  if (file.size > MAX_UPLOAD_BYTES) throw new ApiError(400, TOO_LARGE_MESSAGE);

  const url = await saveImage(Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url }, { status: 201 });
});
