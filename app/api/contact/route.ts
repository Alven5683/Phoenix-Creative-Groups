import { NextResponse } from "next/server";
import { adminRoute, email, publicRoute, readJson, text } from "@/lib/api";
import ContactRequest from "@/models/ContactRequest";

export const GET = adminRoute(async () => {
  return NextResponse.json({ requests: await ContactRequest.find().sort({ createdAt: -1 }) });
});

export const POST = publicRoute(async (request: Request) => {
  const body = await readJson(request);
  await ContactRequest.create({
    name: text(body, "name", { label: "Name", required: true, max: 120 }),
    email: email(body),
    subject: text(body, "subject", { label: "Subject", max: 200 }),
    message: text(body, "message", { label: "Message", required: true, max: 5000 }),
  });
  return NextResponse.json({ success: true }, { status: 201 });
});
