import { v2 as cloudinary } from "cloudinary";
import type { StorageProvider, UploadedAsset } from "./storage.interface";

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are required when STORAGE_PROVIDER=cloudinary."
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export class CloudinaryStorageProvider implements StorageProvider {
  async upload({
    buffer,
    mimeType,
    folder = "crumb-and-hearth/products",
  }: {
    buffer: Buffer;
    filename: string;
    mimeType: string;
    folder?: string;
  }): Promise<UploadedAsset> {
    configureCloudinary();

    const result = await new Promise<{
      public_id: string;
      secure_url: string;
      bytes: number;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
          transformation: [{ quality: "auto", fetch_format: "auto" }],
        },
        (err, res) => {
          if (err || !res) {
            return reject(err || new Error("Cloudinary upload failed"));
          }
          resolve({
            public_id: res.public_id,
            secure_url: res.secure_url,
            bytes: res.bytes,
          });
        }
      );
      stream.end(buffer);
    });

    return {
      storageProvider: "cloudinary",
      storageKey: result.public_id,
      url: result.secure_url,
      mimeType,
      bytes: result.bytes,
    };
  }

  async delete(storageKey: string): Promise<void> {
    configureCloudinary();
    await cloudinary.uploader.destroy(storageKey, { resource_type: "image" });
  }
}

export function getTransformedCloudinaryUrl(
  publicId: string,
  options?: { width?: number; height?: number; crop?: string }
): string {
  configureCloudinary();
  return cloudinary.url(publicId, {
    secure: true,
    transformation: [
      {
        width: options?.width ?? 1200,
        height: options?.height,
        crop: options?.crop ?? "fill",
        quality: "auto",
        fetch_format: "auto",
      },
    ],
  });
}
