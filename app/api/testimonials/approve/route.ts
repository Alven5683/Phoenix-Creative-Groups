import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminRoute, found, objectId, readJson } from "@/lib/api";
import Testimonial from "@/models/Testimonial";

export const POST = adminRoute(async (request: Request) => {
  const { id } = await readJson(request);
  const testimonial = await Testimonial.findByIdAndUpdate(
    objectId(id, "Testimonial ID"),
    { $set: { approved: true, rejected: false } },
    { returnDocument: "after" },
  );
  revalidatePath("/");
  return NextResponse.json(found(testimonial, "Testimonial"));
});
