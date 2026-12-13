import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/api";
import ProposalRequest from "@/models/ProposalRequest";

export const GET = adminRoute(async () => {
  return NextResponse.json(await ProposalRequest.find().sort({ createdAt: -1 }));
});
