import { NextResponse } from "next/server";
import { adminRoute, found } from "@/lib/api";
import Category from "@/models/Category";

function decode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value; // A literal "%" in the name, already decoded by Next.
  }
}

export const DELETE = adminRoute(async (_request: Request, context: { params: Promise<{ name: string }> }) => {
  const { name } = await context.params;
  const category = await Category.findOneAndDelete({ name: { $in: [name, decode(name)] } });
  found(category, "Category");
  return NextResponse.json({ success: true });
});
