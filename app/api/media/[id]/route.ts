import { objectId, publicRoute } from "@/lib/api";
import { readImage } from "@/lib/media";

type Context = { params: Promise<{ id: string }> };

export const GET = publicRoute(async (_request: Request, context: Context) => {
  const { id } = await context.params;
  const image = await readImage(objectId(id, "Image ID"));
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      // An image never changes under the same address, so browsers and the CDN can keep it and spare the database.
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
});
