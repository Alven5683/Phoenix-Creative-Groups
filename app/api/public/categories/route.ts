import { NextResponse } from "next/server";
import { publicRoute } from "@/lib/api";
import Category from "@/models/Category";

export const GET = publicRoute(async () => NextResponse.json(await Category.find({}).sort({ name: 1 })));
