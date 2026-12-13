import { NextResponse } from "next/server";
import { adminRoute, readJson, text } from "@/lib/api";
import Category from "@/models/Category";

export const GET = adminRoute(async () => {
  return NextResponse.json(await Category.find({}).sort({ name: 1 }).lean());
});

export const POST = adminRoute(async (request: Request) => {
  const name = text(await readJson(request), "name", { label: "Name", required: true, max: 80 });
  return NextResponse.json(await Category.create({ name }), { status: 201 });
});
