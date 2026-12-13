import { NextResponse } from "next/server";
import { adminRoute, found, readJson, text } from "@/lib/api";
import Category from "@/models/Category";

export const PUT = adminRoute(async (request: Request) => {
  const body = await readJson(request);
  const oldName = text(body, "oldName", { label: "Current name", required: true, max: 80 });
  const newName = text(body, "newName", { label: "New name", required: true, max: 80 });
  const category = await Category.findOneAndUpdate(
    { name: oldName },
    { $set: { name: newName } },
    { returnDocument: "after", runValidators: true },
  ).lean();
  return NextResponse.json(found(category, "Category"));
});
