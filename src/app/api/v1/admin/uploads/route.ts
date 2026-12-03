import { NextRequest } from "next/server";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { getStorageProvider } from "@/server/storage";
import { ApiError, handleApiError, ok } from "@/server/http";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export async function POST(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const formData = await req.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "products");

    if (!(file instanceof File)) {
      throw new ApiError(400, "FILE_REQUIRED", "Image file is required.");
    }
    if (!ALLOWED_MIME.has(file.type)) {
      throw new ApiError(
        400,
        "INVALID_FILE_TYPE",
        "Only JPEG, PNG, WebP, and AVIF images are allowed."
      );
    }
    if (file.size > MAX_BYTES) {
      throw new ApiError(
        400,
        "FILE_TOO_LARGE",
        "Image must be smaller than 5 MB."
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const storage = getStorageProvider();
    const uploaded = await storage.upload({
      buffer,
      filename: file.name,
      mimeType: file.type,
      folder,
    });

    const asset = await prisma.mediaAsset.create({
      data: {
        storageProvider: uploaded.storageProvider,
        storageKey: uploaded.storageKey,
        url: uploaded.url,
        mimeType: uploaded.mimeType,
        bytes: uploaded.bytes,
      },
    });

    return ok({ asset }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
