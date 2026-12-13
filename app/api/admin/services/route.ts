import { NextResponse } from "next/server";
import { adminRoute, found, objectId, readJson } from "@/lib/api";
import Service from "@/models/Service";

export const GET = adminRoute(async () => {
  return NextResponse.json(await Service.find({}).sort({ createdAt: -1 }));
});

export const POST = adminRoute(async (request: Request) => {
  return NextResponse.json(await Service.create(await readJson(request)), { status: 201 });
});

export const PUT = adminRoute(async (request: Request) => {
  const { _id, ...changes } = await readJson(request);
  const service = await Service.findByIdAndUpdate(
    objectId(_id, "Service ID"),
    { $set: changes },
    { returnDocument: "after", runValidators: true },
  );
  return NextResponse.json(found(service, "Service"));
});

export const DELETE = adminRoute(async (request: Request) => {
  const { _id } = await readJson(request);
  found(await Service.findByIdAndDelete(objectId(_id, "Service ID")), "Service");
  return NextResponse.json({ success: true });
});
