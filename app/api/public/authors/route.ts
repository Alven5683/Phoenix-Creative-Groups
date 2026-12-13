import { NextResponse } from "next/server";
import { publicRoute } from "@/lib/api";
import { serializeAuthor } from "@/lib/authors";
import Author from "@/models/Author";

export const GET = publicRoute(async () => {
  const authors = await Author.find({}).lean();
  return NextResponse.json(authors.map(serializeAuthor));
});
