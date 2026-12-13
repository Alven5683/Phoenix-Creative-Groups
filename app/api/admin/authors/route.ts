import { NextResponse } from "next/server";
import { adminRoute, readJson } from "@/lib/api";
import { authorFields, serializeAuthor } from "@/lib/authors";
import Author from "@/models/Author";

export const GET = adminRoute(async () => {
  const authors = await Author.find({}).sort({ name: 1 }).lean();
  return NextResponse.json(authors.map(serializeAuthor));
});

export const POST = adminRoute(async (request: Request) => {
  const author = await Author.create(authorFields(await readJson(request)));
  return NextResponse.json(serializeAuthor(author.toObject()), { status: 201 });
});
