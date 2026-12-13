import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/api";
import Testimonial from "@/models/Testimonial";

export const GET = adminRoute(async () => {
  const testimonials = await Testimonial.find({}).sort({ createdAt: -1 }).lean();
  return NextResponse.json(testimonials.map(({ _id, ...rest }) => ({ id: String(_id), ...rest })));
});
