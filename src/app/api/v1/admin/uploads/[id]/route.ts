import { NextRequest } from "next/server";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { LocalStorageProvider } from "@/server/storage/local.storage";
import { CloudinaryStorageProvider } from "@/server/storage/cloudinary.storage";
import { ApiError, handleApiError, ok } from "@/server/http";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["ADMIN"]);
    const { id } = await context.params;

    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) {
      throw new ApiError(404, "ASSET_NOT_FOUND", "Media asset not found.");
    }

    if (asset.storageProvider === "cloudinary") {
      await new CloudinaryStorageProvider().delete(asset.storageKey);
    } else {
      await new LocalStorageProvider().delete(asset.storageKey);
    }

    await prisma.mediaAsset.delete({ where: { id } });
    return ok({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
