import { NextResponse } from "next/server";
import { adminRoute, found, objectId, readJson } from "@/lib/api";
import { authorUpdate, serializeAuthor } from "@/lib/authors";
import Author from "@/models/Author";

export const PUT = adminRoute(async (request: Request) => {
  const body = await readJson(request);
  const author = await Author.findByIdAndUpdate(
    objectId(body._id, "Author ID"),
    { $set: authorUpdate(body) },
    { returnDocument: "after", runValidators: true },
  ).lean();
  return NextResponse.json(serializeAuthor(found(author, "Author")));
});
