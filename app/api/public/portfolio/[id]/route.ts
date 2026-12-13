import { NextResponse } from "next/server";
import { found, objectId, publicRoute } from "@/lib/api";
import Portfolio from "@/models/Portfolio";

export const GET = publicRoute(async (_request: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  return NextResponse.json(found(await Portfolio.findById(objectId(id, "Project ID")), "Project"));
});
