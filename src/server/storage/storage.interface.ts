export interface UploadedAsset {
  storageProvider: "local" | "cloudinary";
  storageKey: string;
  url: string;
  mimeType: string;
  bytes: number;
}

export interface StorageProvider {
  upload(params: {
    buffer: Buffer;
    filename: string;
    mimeType: string;
    folder?: string;
  }): Promise<UploadedAsset>;

  delete(storageKey: string): Promise<void>;
}
