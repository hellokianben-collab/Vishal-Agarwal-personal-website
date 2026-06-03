import { v2 as cloudinary } from "cloudinary";

let configured = false;

export function getCloudinary() {
  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

/**
 * Upload a base64 data URI (or remote URL) to Cloudinary.
 * resourceType "auto" handles both images and videos.
 */
export async function uploadToCloudinary(
  dataUri: string,
  folder = "vishal-web",
): Promise<{ url: string; resourceType: string }> {
  const result = await getCloudinary().uploader.upload(dataUri, {
    folder,
    resource_type: "auto",
    overwrite: false,
  });
  return { url: result.secure_url, resourceType: result.resource_type };
}
