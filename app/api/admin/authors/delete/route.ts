import { NextResponse } from "next/server";
import { adminRoute, objectId, readJson } from "@/lib/api";
import Author from "@/models/Author";

export const DELETE = adminRoute(async (request: Request) => {
  const { _id } = await readJson(request);
  await Author.deleteOne({ _id: objectId(_id, "Author ID") });
  return NextResponse.json({ success: true });
});
