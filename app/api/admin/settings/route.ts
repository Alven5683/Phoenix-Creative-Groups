import { NextResponse } from "next/server";
import { adminRoute, readJson, text } from "@/lib/api";
import Setting from "@/models/Setting";

const EMPTY = { siteTitle: "", contactEmail: "", socialLinks: [], footerContent: "" };

export const GET = adminRoute(async () => {
  return NextResponse.json((await Setting.findOne({}).lean()) ?? EMPTY);
});

export const POST = adminRoute(async (request: Request) => {
  const body = await readJson(request);
  const links = Array.isArray(body.socialLinks) ? body.socialLinks : [];
  const settings = await Setting.findOneAndUpdate(
    {},
    {
      $set: {
        siteTitle: text(body, "siteTitle", { label: "Site title", max: 200 }),
        contactEmail: text(body, "contactEmail", { label: "Contact email", max: 254 }),
        socialLinks: links.filter((link): link is string => typeof link === "string" && link.trim() !== ""),
        footerContent: text(body, "footerContent", { label: "Footer text", max: 2000 }),
      },
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );
  return NextResponse.json(settings);
});
