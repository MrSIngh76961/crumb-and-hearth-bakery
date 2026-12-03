import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import type { StorageProvider, UploadedAsset } from "./storage.interface";

const DEFAULT_UPLOAD_DIR = process.env.LOCAL_UPLOAD_DIR || "public/uploads";

function sanitizeExtension(filename: string, mimeType: string): string {
  const extFromName = path.extname(filename).toLowerCase();
  if (extFromName && /^\.[a-z0-9]{1,6}$/.test(extFromName)) {
    return extFromName;
  }
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/avif": ".avif",
  };
  return map[mimeType] ?? ".bin";
}

export class LocalStorageProvider implements StorageProvider {
  async upload({
    buffer,
    filename,
    mimeType,
    folder = "products",
  }: {
    buffer: Buffer;
    filename: string;
    mimeType: string;
    folder?: string;
  }): Promise<UploadedAsset> {
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "general";
    const ext = sanitizeExtension(filename, mimeType);
    const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const relativeKey = `${safeFolder}/${uniqueName}`;

    const baseDir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), DEFAULT_UPLOAD_DIR);
    const targetPath = path.join(baseDir, safeFolder, uniqueName);

    await mkdir(path.dirname(targetPath), { recursive: true });
    await writeFile(targetPath, buffer);

    return {
      storageProvider: "local",
      storageKey: relativeKey,
      url: `/uploads/${relativeKey}`,
      mimeType,
      bytes: buffer.byteLength,
    };
  }

  async delete(storageKey: string): Promise<void> {
    const safeKey = storageKey.replace(/^\/+/, "");
    const baseDir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), DEFAULT_UPLOAD_DIR);
    const targetPath = path.resolve(/*turbopackIgnore: true*/ baseDir, safeKey);

    if (!targetPath.startsWith(baseDir)) {
      throw new Error("Invalid storage key path");
    }

    try {
      await unlink(targetPath);
    } catch {
      // Ignore missing files during cleanup
    }
  }
}
