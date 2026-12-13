import { NextResponse } from "next/server";
import { publicRoute } from "@/lib/api";
import Portfolio from "@/models/Portfolio";

export const GET = publicRoute(async () => NextResponse.json(await Portfolio.find({}).sort({ createdAt: -1 })));
