import {
  isCloudinaryConfigured,
  uploadToCloudinary,
} from "@/lib/cloudinary";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";
// Allow larger payloads for base64 image/model uploads.
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  if (!isCloudinaryConfigured()) {
    return json(
      {
        error:
          "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in your environment variables.",
      },
      400,
    );
  }
  const b = await req.json();
  const dataUri: string | undefined = b.dataUri;
  if (!dataUri || !dataUri.startsWith("data:")) {
    return json({ error: "A base64 data URI is required" }, 400);
  }
  try {
    const { url, resourceType } = await uploadToCloudinary(
      dataUri,
      b.folder || "vishal-web",
    );
    return json({ url, resourceType });
  } catch (e) {
    return json({ error: "Upload failed: " + (e as Error).message }, 500);
  }
}
