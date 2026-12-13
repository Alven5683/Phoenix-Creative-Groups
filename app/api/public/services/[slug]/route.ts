import { NextResponse } from "next/server";
import { found, publicRoute } from "@/lib/api";
import Service from "@/models/Service";

export const GET = publicRoute(async (_request: Request, context: { params: Promise<{ slug: string }> }) => {
  const { slug } = await context.params;
  return NextResponse.json(found(await Service.findOne({ slug }), "Service"));
});
