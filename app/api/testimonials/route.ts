import { NextResponse, type NextRequest } from "next/server";
import { ApiError, jsonError, publicRoute, readJson, text } from "@/lib/api";
import { isAdminAuthenticated } from "@/lib/auth";
import Testimonial from "@/models/Testimonial";

export const GET = publicRoute(async (request: NextRequest) => {
  if (request.nextUrl.searchParams.get("pending")) {
    if (!(await isAdminAuthenticated())) return jsonError(401, "Sign in to continue.");
    return NextResponse.json(await Testimonial.find({ approved: false, rejected: { $ne: true } }).sort({ createdAt: -1 }));
  }
  return NextResponse.json(await Testimonial.find({ approved: true }).sort({ createdAt: -1 }));
});

export const POST = publicRoute(async (request: Request) => {
  const body = await readJson(request);
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new ApiError(400, "Choose a rating from 1 to 5.");

  const image = text(body, "image", { label: "Photo link", max: 2000 });
  if (image && !/^https:\/\//i.test(image)) throw new ApiError(400, "The photo link must start with https://.");

  // Only known fields are saved, so a visitor can't mark their own testimonial as approved.
  await Testimonial.create({
    name: text(body, "name", { label: "Name", required: true, max: 120 }),
    role: text(body, "role", { label: "Role or company", required: true, max: 160 }),
    quote: text(body, "quote", { label: "Feedback", required: true, max: 2000 }),
    image,
    rating,
  });
  return NextResponse.json({ success: true }, { status: 201 });
});
