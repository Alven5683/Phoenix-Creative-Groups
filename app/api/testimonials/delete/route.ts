import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminRoute, found, objectId, readJson } from "@/lib/api";
import Testimonial from "@/models/Testimonial";

export const POST = adminRoute(async (request: Request) => {
  const { id } = await readJson(request);
  found(await Testimonial.findByIdAndDelete(objectId(id, "Testimonial ID")), "Testimonial");
  revalidatePath("/");
  return NextResponse.json({ success: true });
});
