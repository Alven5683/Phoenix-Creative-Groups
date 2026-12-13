import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { setAdminCookie, signAdminJwt, verifyAdminSecret } from "@/lib/auth";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const secret = (body as { secret?: unknown } | null)?.secret;

  if (!process.env.ADMIN_SECRET || !process.env.JWT_SECRET) {
    console.error("[auth] ADMIN_SECRET and JWT_SECRET must both be set.");
    return jsonError(500, "Admin sign-in isn't configured on this server.");
  }
  if (typeof secret !== "string" || !verifyAdminSecret(secret)) {
    return jsonError(401, "That password isn't right. Check it and try again.");
  }

  await setAdminCookie(signAdminJwt());
  return NextResponse.json({ success: true });
}
