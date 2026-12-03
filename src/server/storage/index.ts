import { CloudinaryStorageProvider } from "./cloudinary.storage";
import { LocalStorageProvider } from "./local.storage";
import type { StorageProvider } from "./storage.interface";

export function getStorageProvider(): StorageProvider {
  const provider = process.env.STORAGE_PROVIDER ?? "local";

  if (provider === "cloudinary") {
    return new CloudinaryStorageProvider();
  }

  return new LocalStorageProvider();
}
