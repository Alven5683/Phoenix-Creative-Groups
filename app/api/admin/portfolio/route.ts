import { NextResponse } from "next/server";
import { adminRoute, readJson } from "@/lib/api";
import Portfolio from "@/models/Portfolio";

export const GET = adminRoute(async () => {
  return NextResponse.json(await Portfolio.find({}).sort({ createdAt: -1 }));
});

export const POST = adminRoute(async (request: Request) => {
  return NextResponse.json(await Portfolio.create(await readJson(request)), { status: 201 });
});
