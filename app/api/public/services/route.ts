import { NextResponse } from "next/server";
import { publicRoute } from "@/lib/api";
import Service from "@/models/Service";

export const GET = publicRoute(async () => NextResponse.json(await Service.find({}).sort({ createdAt: -1 })));
