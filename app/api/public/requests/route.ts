import { NextResponse } from "next/server";
import { ApiError, email, publicRoute, readJson, text } from "@/lib/api";
import ProposalRequest from "@/models/ProposalRequest";

export const POST = publicRoute(async (request: Request) => {
  const body = await readJson(request);
  const total = Number(body.total);
  if (!Number.isFinite(total) || total < 0) throw new ApiError(400, "The estimate total isn't valid.");

  const features = Array.isArray(body.features) ? body.features : [];
  await ProposalRequest.create({
    name: text(body, "name", { label: "Name", required: true, max: 120 }),
    email: email(body),
    phone: text(body, "phone", { label: "Phone", max: 40 }),
    message: text(body, "message", { label: "Message", max: 5000 }),
    type: text(body, "type", { label: "Website type", required: true, max: 80 }),
    pages: text(body, "pages", { label: "Size", required: true, max: 80 }),
    design: text(body, "design", { label: "Design", required: true, max: 80 }),
    features: features.filter((feature): feature is string => typeof feature === "string").slice(0, 20),
    total,
  });
  return NextResponse.json({ success: true }, { status: 201 });
});
