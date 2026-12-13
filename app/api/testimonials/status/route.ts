import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ApiError, adminRoute, found, objectId, readJson } from "@/lib/api";
import Testimonial from "@/models/Testimonial";

export const POST = adminRoute(async (request: Request) => {
  const { id, status } = await readJson(request);
  if (status !== "approved" && status !== "rejected") {
    throw new ApiError(400, "Status must be approved or rejected.");
  }
  const testimonial = await Testimonial.findByIdAndUpdate(
    objectId(id, "Testimonial ID"),
    { $set: { approved: status === "approved", rejected: status === "rejected" } },
    { returnDocument: "after" },
  );
  revalidatePath("/");
  return NextResponse.json(found(testimonial, "Testimonial"));
});
